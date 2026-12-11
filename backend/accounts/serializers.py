from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

User = get_user_model()


class ParticipantLoginSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True, allow_blank=False)
    password = serializers.CharField(required=True, allow_blank=False, write_only=True, trim_whitespace=False)

    def validate_email(self, value):
        return value.strip().lower()


class ParticipantLogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField(required=False, allow_blank=False)


class AdminCreateParticipantSerializer(serializers.Serializer):
    full_name = serializers.CharField(required=True, allow_blank=False, max_length=120, trim_whitespace=True)
    email = serializers.EmailField(required=True, allow_blank=False, max_length=254)
    password = serializers.CharField(required=True, allow_blank=False, write_only=True, trim_whitespace=False)
    confirm_password = serializers.CharField(required=True, allow_blank=False, write_only=True, trim_whitespace=False)

    def validate_full_name(self, value):
        cleaned = ' '.join(value.split())
        if not cleaned:
            raise serializers.ValidationError('Full name is required.')
        return cleaned

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.filter(email__iexact=normalized).exists():
            raise serializers.ValidationError('An account with this email address already exists.')
        return normalized

    def validate(self, attrs):
        password = attrs.get('password', '')
        confirm_password = attrs.get('confirm_password', '')
        if password != confirm_password:
            raise serializers.ValidationError({'confirm_password': ['Passwords do not match.']})

        temp_user = User(email=attrs.get('email', ''), full_name=attrs.get('full_name', ''))
        try:
            validate_password(password, user=temp_user)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({'password': list(exc.messages)})

        return attrs


class AdminLoginSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True, allow_blank=False)
    password = serializers.CharField(required=True, allow_blank=False, write_only=True, trim_whitespace=False)

    def validate_email(self, value):
        return value.strip().lower()


class AdminUpdateUserSerializer(serializers.Serializer):
    full_name = serializers.CharField(required=False, allow_blank=False, max_length=120, trim_whitespace=True)
    email = serializers.EmailField(required=False, allow_blank=False, max_length=254)
    is_active = serializers.BooleanField(required=False)
    is_staff = serializers.BooleanField(required=False)

    def validate_full_name(self, value):
        cleaned = ' '.join(value.split())
        if not cleaned:
            raise serializers.ValidationError('Full name is required.')
        return cleaned

    def validate_email(self, value):
        normalized = value.strip().lower()
        user_id = self.context.get('user_id')
        qs = User.objects.filter(email__iexact=normalized)
        if user_id is not None:
            qs = qs.exclude(pk=user_id)
        if qs.exists():
            raise serializers.ValidationError('An account with this email address already exists.')
        return normalized


class AdminSettingsUpdateSerializer(serializers.Serializer):
    full_name = serializers.CharField(required=False, allow_blank=False, max_length=120, trim_whitespace=True)
    current_password = serializers.CharField(required=False, allow_blank=False, write_only=True, trim_whitespace=False)
    new_password = serializers.CharField(required=False, allow_blank=False, write_only=True, trim_whitespace=False)
    confirm_password = serializers.CharField(required=False, allow_blank=False, write_only=True, trim_whitespace=False)

    def validate_full_name(self, value):
        cleaned = ' '.join(value.split())
        if not cleaned:
            raise serializers.ValidationError('Full name cannot be blank.')
        return cleaned

    def validate(self, attrs):
        has_pw_field = any(k in attrs for k in ('current_password', 'new_password', 'confirm_password'))
        if has_pw_field:
            current_pw = attrs.get('current_password')
            new_pw = attrs.get('new_password')
            confirm_pw = attrs.get('confirm_password')
            if not current_pw or not new_pw or not confirm_pw:
                raise serializers.ValidationError({'detail': 'All password fields are required to change password.'})
            if new_pw != confirm_pw:
                raise serializers.ValidationError({'confirm_password': ['New passwords do not match.']})
            user = self.context.get('user')
            if user and not user.check_password(current_pw):
                raise serializers.ValidationError({'current_password': ['Current password is incorrect.']})
            try:
                validate_password(new_pw, user=user)
            except DjangoValidationError as exc:
                raise serializers.ValidationError({'new_password': list(exc.messages)})
        return attrs
