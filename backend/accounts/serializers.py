from rest_framework import serializers


class ParticipantLoginSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True, allow_blank=False)
    password = serializers.CharField(required=True, allow_blank=False, write_only=True, trim_whitespace=False)

    def validate_email(self, value):
        return value.strip().lower()


class ParticipantLogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField(required=False, allow_blank=False)
