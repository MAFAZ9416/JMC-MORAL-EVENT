from rest_framework import serializers


class CertificateGenerateSerializer(serializers.Serializer):
    full_name = serializers.CharField(
        required=True,
        allow_blank=False,
        max_length=120,
        trim_whitespace=True,
    )

    def validate_full_name(self, value):
        cleaned = ' '.join(value.split())
        if not cleaned:
            raise serializers.ValidationError('Full name cannot be blank.')
        if len(cleaned) > 120:
            raise serializers.ValidationError('Full name must be 120 characters or fewer.')
        return cleaned
