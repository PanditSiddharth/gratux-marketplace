# Gratux collab relay

Live at `wss://gratux.studic.in/relay` (systemd `collab-relay`, port 8787, files in `/opt/collab-relay`).
Documents stay in memory only. Limits are in `LIMITS` in `server.mjs`. Preview is off here (`PREVIEW=0`)
because it would serve other people's pages from this website's domain.

The website deploy does not update the relay. After a change, copy `server.mjs` to
`/opt/collab-relay/relay/` and run `systemctl restart collab-relay` (this ends live sessions).
