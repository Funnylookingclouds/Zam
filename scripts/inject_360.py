#!/usr/bin/env python3
"""Mark an mp4 as a monoscopic equirectangular 360° video (Google Spherical Video V1 metadata, as YouTube expects).

Inserts a `uuid` box (ffcc8263-f855-4a93-8814-587a02521fdd) with the GSpherical XML into the video track and fixes the
size of the parent boxes and, if moov sits before mdat (faststart), the chunk offsets (stco/co64).
Usage: inject_360.py in.mp4 out.mp4
"""
import struct, sys

UUID = bytes.fromhex("ffcc8263f8554a938814587a02521fdd")
XML = (b'<?xml version="1.0"?><rdf:SphericalVideo xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" '
       b'xmlns:GSpherical="http://ns.google.com/videos/1.0/spherical/"><GSpherical:Spherical>true</GSpherical:Spherical>'
       b'<GSpherical:Stitched>true</GSpherical:Stitched><GSpherical:StitchingSoftware>ZAM</GSpherical:StitchingSoftware>'
       b'<GSpherical:ProjectionType>equirectangular</GSpherical:ProjectionType></rdf:SphericalVideo>')
BOX = struct.pack(">I4s", 8 + 16 + len(XML), b"uuid") + UUID + XML
CONTAINERS = {b"moov", b"trak", b"mdia", b"minf", b"stbl", b"edts", b"dinf"}


def boxes(buf, start, end):
    i = start
    while i < end:
        size, typ = struct.unpack(">I4s", buf[i:i + 8]); hdr = 8
        if size == 1: size = struct.unpack(">Q", buf[i + 8:i + 16])[0]; hdr = 16
        elif size == 0: size = end - i
        yield i, size, typ, hdr
        i += size


def shift_offsets(buf, start, end, delta):
    for i, size, typ, hdr in boxes(buf, start, end):
        if typ in CONTAINERS: shift_offsets(buf, i + hdr, i + size, delta)
        elif typ == b"stco":
            n = struct.unpack(">I", buf[i + 12:i + 16])[0]
            for k in range(n):
                p = i + 16 + 4 * k; struct.pack_into(">I", buf, p, struct.unpack(">I", buf[p:p + 4])[0] + delta)
        elif typ == b"co64":
            n = struct.unpack(">I", buf[i + 12:i + 16])[0]
            for k in range(n):
                p = i + 16 + 8 * k; struct.pack_into(">Q", buf, p, struct.unpack(">Q", buf[p:p + 8])[0] + delta)


def main(src, dst):
    buf = bytearray(open(src, "rb").read())
    top = list(boxes(buf, 0, len(buf)))
    moov = next(b for b in top if b[2] == b"moov"); mdat = next(b for b in top if b[2] == b"mdat")
    mi, ms, _, mh = moov
    trak = None
    for i, size, typ, hdr in boxes(buf, mi + mh, mi + ms):
        if typ != b"trak": continue
        if b"vide" in bytes(buf[i:i + size]) and buf.find(b"hdlr", i, i + size) != -1:
            h = buf.find(b"hdlr", i, i + size)
            if bytes(buf[h + 12:h + 16]) == b"vide": trak = (i, size, hdr); break
    if not trak: sys.exit("no video track")
    if bytes(UUID) in bytes(buf[trak[0]:trak[0] + trak[1]]): print("already tagged"); open(dst, "wb").write(buf); return
    d = len(BOX)
    if mi < mdat[0]: shift_offsets(buf, mi + mh, mi + ms, d)  # moov before mdat → data moves by d
    ti, ts, th = trak
    struct.pack_into(">I", buf, ti, ts + d); struct.pack_into(">I", buf, mi, ms + d)
    out = buf[:ti + ts] + BOX + buf[ti + ts:]
    open(dst, "wb").write(out)
    print(f"tagged as 360 equirectangular: {dst} (+{d} bytes)")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
