from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.db.models import Count
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User


class UserSerializer(serializers.ModelSerializer):
    measurement_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'full_name',
            'email',
            'phone',
            'role',
            'account_type',
            'account_status',
            'company_name',
            'preferred_unit',
            'is_active',
            'created_at',
            'last_login',
            'measurement_count',
        ]
        read_only_fields = ['id', 'role', 'account_status', 'is_active', 'created_at', 'last_login', 'measurement_count']

    def get_measurement_count(self, obj) -> int:
        annotated = getattr(obj, 'measurement_total', None)
        if annotated is not None:
            return int(annotated)
        return obj.packages.aggregate(total=Count('measurements'))['total'] or 0


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['full_name', 'email', 'phone', 'account_type', 'company_name', 'password', 'confirm_password']

    def validate_email(self, value: str) -> str:
        email = value.strip().lower()
        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError('An account with this email address already exists.')
        return email

    def validate(self, attrs):
        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        validate_password(attrs['password'])
        return attrs

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        password = validated_data.pop('password')
        # Public registration always creates a customer account (admins provisioned internally)
        user = User.objects.create_user(password=password, role=User.Role.CUSTOMER, **validated_data)
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    remember_me = serializers.BooleanField(default=False, required=False)

    def validate(self, attrs):
        email = attrs['email'].strip().lower()
        password = attrs['password']
        try:
            existing = User.objects.get(email=email)
            if existing.account_status != User.AccountStatus.ACTIVE:
                raise serializers.ValidationError('Your account is currently deactivated. Please contact support.')
        except User.DoesNotExist:
            pass

        user = authenticate(username=email, password=password)
        if not user:
            raise serializers.ValidationError('Invalid email address or password.')

        refresh = RefreshToken.for_user(user)
        return {
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            },
        }


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = self.context['request'].user
        if not user.check_password(attrs['current_password']):
            raise serializers.ValidationError({'current_password': 'Current password is incorrect.'})
        if attrs['new_password'] != attrs['confirm_password']:
            raise serializers.ValidationError({'confirm_password': 'New passwords do not match.'})
        validate_password(attrs['new_password'], user=user)
        return attrs


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()


class AdminUserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['full_name', 'phone', 'account_type', 'account_status', 'company_name', 'role']
