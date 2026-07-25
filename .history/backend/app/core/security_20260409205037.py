import os
import base64
import hashlib
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from app.core.config import get_settings

settings = get_settings()

def _get_fernet() -> Fernet:
    """Derive a Fernet key from the configured encryption key."""
    raw = settings.encryption_key or "default-dev-key-change-in-production"
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=b"codeContext2024!",  # static salt – change per deployment
        iterations=100_000,
    )
    key = base64.urlsafe_b64encode(kdf.derive(raw.encode()))
    return Fernet(key)

_fernet = _get_fernet()

def encrypt_bytes(data: bytes) -> bytes:
    """Encrypt raw bytes."""
    return _fernet.encrypt(data)

def decrypt_bytes(token: bytes) -> bytes:
    """Decrypt previously-encrypted bytes."""
    return _fernet.decrypt(token)

def encrypt_file(src_path: str, dst_path: str) -> None:
    """Read src, encrypt, write to dst."""
    with open(src_path, "rb") as f:
        data = f.read()
    encrypted = encrypt_bytes(data)
    with open(dst_path, "wb") as f:
        f.write(encrypted)

def decrypt_file(src_path: str) -> bytes:
    """Read encrypted file and return plain bytes."""
    with open(src_path, "rb") as f:
        return decrypt_bytes(f.read())

def file_hash(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()