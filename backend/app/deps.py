"""Reusable FastAPI dependencies: current user and admin guard."""
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.exceptions import AuthenticationError, ForbiddenError
from app.models import Role, User
from app.repositories.users import UserRepository
from app.security import decode_access_token

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None:
        raise AuthenticationError("Authentication required")
    claims = decode_access_token(credentials.credentials)
    user = UserRepository(db).get_by_id(claims.user_id)
    if user is None:
        raise AuthenticationError("User no longer exists")
    return user


def require_admin(user: User = Depends(get_current_user)) -> User:
    if user.role != Role.ADMIN:
        raise ForbiddenError("Admin access required")
    return user
