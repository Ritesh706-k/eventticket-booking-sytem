from datetime import timedelta

import pytest

from app.exceptions import AuthenticationError
from app.security import create_access_token, decode_access_token, hash_password, verify_password


def test_hash_is_not_plaintext_and_verifies():
    hashed = hash_password("Secret123!")
    assert hashed != "Secret123!"
    assert verify_password("Secret123!", hashed)


def test_wrong_password_does_not_verify():
    assert not verify_password("nope", hash_password("Secret123!"))


def test_token_round_trip_carries_subject_and_role():
    token = create_access_token(user_id=7, role="admin")
    claims = decode_access_token(token)
    assert claims.user_id == 7
    assert claims.role == "admin"


def test_expired_token_is_rejected():
    token = create_access_token(user_id=1, role="user", expires_delta=timedelta(seconds=-1))
    with pytest.raises(AuthenticationError):
        decode_access_token(token)


def test_garbage_token_is_rejected():
    with pytest.raises(AuthenticationError):
        decode_access_token("not-a-token")
