"""ElevenLabs key: a text file on Alexandre's server if it is there, else the cloud environment's network secret.
Never print it, never put it on a command line or in this (public) repository."""
import glob, os
def key():
    for f in [os.environ.get("ELEVENLABS_KEY_FILE", "")] + sorted(glob.glob(os.path.expanduser("~/mnt/_CLES/elevenlabs*.txt"))):
        if f and os.path.isfile(f):
            b = open(f, "rb").read()
            k = (b.decode("utf-16") if b[:2] in (b"\xff\xfe", b"\xfe\xff") else b.decode("utf-8-sig")).strip()
            if k: return k
    return "proxy-injected"
