import { LitElement as e, css as t, html as n } from "lit";
import { customElement as r, property as i } from "lit/decorators.js";
import { dp as a, set as o } from "@supersoniks/concorde/core/utils/PublisherProxy";
// src/shared/audio/dp.ts
function s(e) {
	if (typeof e != "object" || !e) return e;
	try {
		return JSON.parse(JSON.stringify(e));
	} catch {
		return e;
	}
}
var c = (e) => {
	try {
		return JSON.stringify(e) ?? "";
	} catch {
		return String(Math.random());
	}
};
function l(e, t) {
	let n = a(e), r = null, i = !1, o = (e) => {
		let n = s(e);
		r = c(n), t(n);
	}, l = () => {
		if (i || typeof n.get != "function") return;
		let e = s(n.get()), a = c(e);
		if (a !== r) {
			r = a, i = !0;
			try {
				t(e);
			} finally {
				i = !1;
			}
		}
	};
	return n.onAssign(o), n.onInternalMutation?.(l), () => {
		n.offAssign(o), n.offInternalMutation?.(l);
	};
}
// src/addons/p2p/room-client.ts
var u = class extends Error {
	constructor(e, t) {
		super(t), this.code = e;
	}
}, d = 24e4, f = class {
	constructor(e) {
		this.state = p(), this.creds = null, this.key = "", this.source = null, this.renewTimer = null, this.retryTimer = null, this.retry = 0, this.closed = !1, this.inflight = !1, this.hasQueued = !1, this.stateListeners = /* @__PURE__ */ new Set(), this.messageListeners = /* @__PURE__ */ new Set(), this.opts = e, this.f = e.fetch ?? ((...e) => globalThis.fetch(...e)), this.ES = e.EventSource ?? globalThis.EventSource;
	}
	onState(e) {
		return this.stateListeners.add(e), () => this.stateListeners.delete(e);
	}
	onMessage(e) {
		return this.messageListeners.add(e), () => this.messageListeners.delete(e);
	}
	async listRooms() {
		let e = await this.call("GET", ""), t = Array.isArray(e) ? e : e.member ?? e.rooms ?? [];
		return Array.isArray(t) ? t : [];
	}
	async create(e) {
		this.leaveLocal(), this.setState({
			...p(),
			status: "connecting"
		});
		try {
			let t = await this.call("POST", "", m(e));
			return await this.enter(t);
		} catch (e) {
			throw this.fail(e), e;
		}
	}
	async join(e) {
		this.leaveLocal(), this.setState({
			...p(),
			status: "connecting"
		});
		try {
			let t = await this.call("POST", "/join", m(e));
			return await this.enter(t), this.state;
		} catch (e) {
			return this.fail(e), this.state;
		}
	}
	async decide(e, t) {
		await this.authed("/requests", {
			targetId: e,
			accept: t
		}), this.setState({
			...this.state,
			pending: this.state.pending.filter((t) => t.id !== e)
		});
	}
	async kick(e) {
		await this.authed("/kick", { targetId: e });
	}
	async leave() {
		this.state.room && this.state.me && await this.authed("/leave", {}).catch(() => void 0), this.leaveLocal(), this.setState(p());
	}
	leaveNow() {
		let { room: e, me: t } = this.state;
		e && t && this.f(this.url(`/${e.id}/leave`), {
			method: "POST",
			keepalive: !0,
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				memberId: t.id,
				key: this.key
			})
		}).catch(() => void 0), this.leaveLocal(), this.setState(p());
	}
	close() {
		this.leaveLocal(), this.closed = !0;
	}
	async send(e, t = {}) {
		if (this.state.status === "ready" && this.creds?.topics.data && this.state.me) {
			if (t.coalesce && this.inflight) this.queued = e, this.hasQueued = !0;
			else {
				this.inflight = !0;
				try {
					await this.publish(e);
				} finally {
					if (this.inflight = !1, this.hasQueued) {
						let e = this.queued;
						this.hasQueued = !1, this.queued = void 0, this.send(e, { coalesce: !0 });
					}
				}
			}
		}
	}
	async publish(e) {
		let t = this.creds, n = new URLSearchParams({
			topic: t.topics.data,
			data: JSON.stringify({
				f: this.state.me.id,
				d: e
			}),
			private: "on"
		}), r = await this.f(t.hubUrl, {
			method: "POST",
			headers: { Authorization: `Bearer ${t.token}` },
			body: n
		});
		if (r.status === 401 || r.status === 403) {
			await this.renew();
			let e = await this.f(this.creds.hubUrl, {
				method: "POST",
				headers: { Authorization: `Bearer ${this.creds.token}` },
				body: n
			});
			if (!e.ok) throw new u(e.status, "publish refused");
		} else if (!r.ok) throw new u(r.status, "publish failed");
	}
	url(e) {
		let t = (this.opts.api ?? "").replace(/\/+$/, ""), n = this.opts.linkToken ? `?k=${encodeURIComponent(this.opts.linkToken)}` : "";
		return `${t}/api/public/artifacts/${encodeURIComponent(this.opts.artifact)}/rooms${e}${n}`;
	}
	async call(e, t, n) {
		let r = await this.f(this.url(t), {
			method: e,
			headers: n === void 0 ? void 0 : { "Content-Type": "application/json" },
			body: n === void 0 ? void 0 : JSON.stringify(n)
		}), i = null;
		try {
			i = await r.json();
		} catch {}
		if (!r.ok) {
			let e = i;
			throw new u(r.status, e?.detail ?? e?.message ?? e?.title ?? `HTTP ${r.status}`);
		}
		return i;
	}
	async authed(e, t) {
		let { room: n, me: r } = this.state;
		if (!n || !r) throw new u(400, "not in a room");
		return this.call("POST", `/${n.id}${e}`, {
			memberId: r.id,
			key: this.key,
			...t
		});
	}
	async enter(e) {
		return this.key = e.member.key, this.creds = e.mercure, this.state = {
			status: e.status === "pending" ? "pending" : "ready",
			error: "",
			room: e.room,
			me: {
				id: e.member.id,
				pseudo: e.member.pseudo,
				host: e.member.host,
				status: e.status
			},
			members: e.members ?? [],
			pending: []
		}, this.closed = !1, this.subscribe(), this.scheduleRenew(), this.emit(), e.room;
	}
	subscribe() {
		this.source?.close(), this.source = null;
		let e = this.creds;
		if (!e || !this.ES) return;
		let t = new URL(e.hubUrl, globalThis.location?.href);
		for (let n of [
			e.topics.member,
			e.topics.data,
			e.topics.ctl,
			e.topics.host
		]) n && t.searchParams.append("topic", n);
		t.searchParams.set("authorization", e.token);
		let n = new this.ES(t.toString());
		this.source = n, n.onopen = () => {
			this.retry = 0;
		}, n.onmessage = (e) => this.onEvent(e), n.onerror = () => {
			n.readyState === 2 && !this.closed && this.source === n && this.scheduleReconnect();
		};
	}
	scheduleReconnect() {
		if (this.retryTimer) return;
		let e = Math.min(15e3, (this.opts.retryMs ?? 500) * 2 ** this.retry++);
		this.retryTimer = setTimeout(async () => {
			this.retryTimer = null;
			try {
				await this.renew();
			} catch (e) {
				if (e instanceof u && (e.code === 403 || e.code === 404)) {
					this.setState({
						...this.state,
						status: "kicked",
						error: e.message
					}), this.leaveLocal();
					return;
				}
				this.scheduleReconnect();
			}
		}, e);
	}
	async renew() {
		let { room: e, me: t } = this.state;
		if (!e || !t) return;
		let n = await this.authed("/token", {}), r = this.state.status === "pending";
		this.creds = n.mercure;
		let i = n.status === "active";
		this.state = {
			...this.state,
			room: n.room ?? e,
			members: n.members ?? this.state.members,
			status: i ? "ready" : "pending",
			me: {
				...t,
				status: n.status
			}
		}, r === (this.state.status === "pending") && this.source && this.source.readyState !== 2 || this.subscribe(), this.emit();
	}
	scheduleRenew() {
		this.renewTimer && clearTimeout(this.renewTimer);
		let e = Math.min(d, Math.max(5e3, (this.creds?.expiresIn ?? 300) * 800));
		this.renewTimer = setTimeout(async () => {
			if (this.renewTimer = null, !this.closed) {
				try {
					await this.renew();
				} catch (e) {
					if (e instanceof u && (e.code === 403 || e.code === 404)) {
						this.setState({
							...this.state,
							status: e.code === 404 ? "closed" : "kicked",
							error: e.message
						}), this.leaveLocal();
						return;
					}
				}
				this.closed || this.scheduleRenew();
			}
		}, e);
	}
	onEvent(e) {
		let t;
		try {
			t = JSON.parse(e.data);
		} catch {
			return;
		}
		if (!t || typeof t != "object") return;
		let n = t;
		switch (n.type) {
			case "roster": {
				let e = Array.isArray(n.members) ? n.members : [], t = this.state.room ? {
					...this.state.room,
					members: e.length,
					full: e.length >= this.state.room.max
				} : null;
				this.setState({
					...this.state,
					members: e,
					room: t
				});
				return;
			}
			case "join-request": {
				let e = n.member;
				e?.id && !this.state.pending.some((t) => t.id === e.id) && this.setState({
					...this.state,
					pending: [...this.state.pending, e]
				});
				return;
			}
			case "approved":
				this.renew().catch((e) => this.fail(e));
				return;
			case "rejected":
				this.finish("rejected");
				return;
			case "kicked":
				if (typeof n.member == "string" && n.member !== this.state.me?.id) return;
				this.finish("kicked");
				return;
			case "closed":
				this.finish("closed");
				return;
		}
		if (typeof n.f == "string" && "d" in n) {
			if (n.f === this.state.me?.id) return;
			let e = this.state.members.find((e) => e.id === n.f)?.pseudo ?? "";
			for (let t of this.messageListeners) t({
				from: n.f,
				pseudo: e,
				data: n.d
			});
		}
	}
	finish(e) {
		this.leaveLocal(), this.setState({
			...this.state,
			status: e,
			pending: []
		});
	}
	leaveLocal() {
		this.source?.close(), this.source = null, this.renewTimer && clearTimeout(this.renewTimer), this.retryTimer && clearTimeout(this.retryTimer), this.renewTimer = this.retryTimer = null, this.creds = null, this.key = "", this.hasQueued = !1, this.queued = void 0, this.closed = !0;
	}
	fail(e) {
		let t = e instanceof Error ? e.message : String(e);
		this.leaveLocal(), this.setState({
			...p(),
			status: "error",
			error: t
		});
	}
	setState(e) {
		this.state = e, this.emit();
	}
	emit() {
		for (let e of this.stateListeners) e(this.state);
	}
};
function p() {
	return {
		status: "idle",
		error: "",
		room: null,
		me: null,
		members: [],
		pending: []
	};
}
function m(e) {
	return Object.fromEntries(Object.entries(e).filter(([, e]) => e !== void 0 && e !== ""));
}
// \0@oxc-project+runtime@0.156.0/helpers/esm/decorate.js
function h(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
// src/addons/p2p/p2p.ts
var g = "sonic-p2p", _ = class extends e {
	constructor(...e) {
		super(...e), this.api = "", this.artifact = "", this.linkToken = "", this.pseudo = "", this.share = "", this.rate = 20, this.control = "", this.room = "", this.store = "", this.messageAction = "", this.outDataProvider = "", this.peersDataProvider = "", this.client = null, this.again = null, this.tries = 0, this.entering = !1, this.offs = [], this.unsubShare = null, this.unsubControl = null, this.rooms = [], this.peers = {}, this.received = 0, this.lastSent = 0, this.sendTimer = null, this.pendingShare = null, this.publishTimer = null, this.onHide = () => {
			this.room && this.client?.leaveNow();
		}, this.onShow = (e) => {
			this.room && e.persisted && this.reenter(0);
		}, this.inRoom = "", this.errorOverride = "";
	}
	static {
		this.styles = t`
    :host {
      display: none;
    }
  `;
	}
	connectedCallback() {
		super.connectedCallback(), globalThis.addEventListener?.("pagehide", this.onHide), globalThis.addEventListener?.("pageshow", this.onShow), this.publishState(), this.publishPeers();
	}
	disconnectedCallback() {
		this.unsubShare?.(), this.unsubControl?.(), this.unsubShare = this.unsubControl = null, globalThis.removeEventListener?.("pagehide", this.onHide), globalThis.removeEventListener?.("pageshow", this.onShow), this.again && clearTimeout(this.again), this.again = null, this.offs.forEach((e) => e()), this.offs = [], this.sendTimer && clearTimeout(this.sendTimer), this.publishTimer && clearTimeout(this.publishTimer), this.client?.close(), this.client = null, super.disconnectedCallback();
	}
	updated(e) {
		(e.has("api") || e.has("artifact") || e.has("linkToken")) && this.resetClient(), (e.has("room") || this.room && (e.has("api") || e.has("artifact") || e.has("linkToken"))) && (this.tries = 0, this.room ? this.reenter(0) : e.get("room") && this.run({
			n: 0,
			type: "leave"
		})), e.has("share") && (this.unsubShare?.(), this.unsubShare = this.share ? l(this.share, (e) => this.queueShare(e)) : null), e.has("control") && (this.unsubControl?.(), this.lastCmd = void 0, this.unsubControl = this.control ? l(this.control, (e) => {
			let t = e?.cmd;
			if (!t || typeof t.n != "number") return;
			let n = this.lastCmd;
			this.lastCmd = t.n, n !== void 0 && t.n > n && this.run(t);
		}) : null);
	}
	reenter(e) {
		this.again && clearTimeout(this.again), this.again = setTimeout(() => {
			this.again = null, this.enterRoom();
		}, e);
	}
	async enterRoom() {
		let e = this.room && this.isConnected ? this.ensureClient() : null;
		if (e) {
			if (this.entering) return this.reenter(300);
			if (e.state.status !== "ready" || this.inRoom !== this.room) {
				this.entering = !0;
				try {
					await this.tryRoom(e);
				} finally {
					this.entering = !1;
				}
			}
		}
	}
	async tryRoom(e) {
		e.state.status === "ready" && await e.leave();
		let t = this.room, n = this.pseudo || "invité";
		if (await e.join({
			pseudo: n,
			code: t
		}), e.state.status === "error" && e !== null && t === this.room && await e.create({
			name: t,
			pseudo: n,
			code: t,
			listed: !1,
			max: 32
		}).catch(() => void 0), e !== this.client || !this.isConnected) return e.leaveNow();
		if (e.state.status === "ready" && (this.inRoom = t), t !== this.room) return this.room ? this.reenter(0) : void e.leave();
		e.state.status === "ready" ? this.tries = 0 : this.retryRoom();
	}
	retryRoom() {
		this.room && !this.again && this.reenter(Math.min(3e4, 1e3 * 2 ** this.tries++) * (.75 + Math.random() * .5));
	}
	getState() {
		return s({
			...this.client?.state ?? {
				status: "idle",
				error: "",
				room: null,
				me: null,
				members: [],
				pending: []
			},
			rooms: this.rooms,
			received: this.received
		});
	}
	async run(e) {
		let t = this.ensureClient();
		if (!t) return;
		let n = v(e.pseudo) || this.pseudo;
		this.errorOverride = "";
		try {
			switch (e.type) {
				case "refresh":
					this.rooms = await t.listRooms(), this.publishState();
					break;
				case "create":
					await t.create({
						name: v(e.name),
						pseudo: n,
						access: e.access === "approval" ? "approval" : "open",
						code: typeof e.code == "boolean" || typeof e.code == "string" ? e.code : void 0,
						listed: typeof e.listed == "boolean" ? e.listed : void 0,
						max: typeof e.max == "number" ? e.max : void 0
					});
					break;
				case "join":
					await t.join({
						pseudo: n,
						roomId: v(e.roomId) || void 0,
						code: v(e.code) || void 0
					});
					break;
				case "leave":
					await t.leave(), this.peers = {}, this.publishPeers();
					break;
				case "approve":
				case "reject":
					await t.decide(v(e.id), e.type === "approve");
					break;
				case "kick":
					await t.kick(v(e.id));
					break;
				case "send": await t.send(e.data);
			}
		} catch (e) {
			let t = e instanceof Error ? e.message : String(e);
			this.errorOverride = t, this.publishState();
		}
	}
	ensureClient() {
		if (this.client) return this.client;
		if (!this.artifact || !/^[a-z0-9][a-z0-9-]{2,63}$/.test(this.artifact)) return this.errorOverride = "attribut artifact manquant ou invalide", this.publishState(), null;
		if (this.api && !/^https?:\/\//i.test(this.api)) return this.errorOverride = "attribut api : URL http(s) attendue", this.publishState(), null;
		this.errorOverride = "";
		let e = new f({
			api: this.api,
			artifact: this.artifact,
			linkToken: this.linkToken || void 0
		});
		return this.offs.push(e.onState((e) => {
			e.status === "ready" ? this.prunePeers(e) : this.peers = {}, (e.status === "closed" || e.status === "kicked") && this.retryRoom(), this.publishState(), this.publishPeers();
		}), e.onMessage((e) => this.onMessage(e))), this.client = e, e;
	}
	resetClient() {
		this.client?.close(), this.offs.forEach((e) => e()), this.offs = [], this.client = null, this.peers = {}, this.publishState(), this.publishPeers();
	}
	prunePeers(e) {
		let t = new Set(e.members.map((e) => e.id));
		for (let e of Object.keys(this.peers)) t.has(e) || delete this.peers[e];
	}
	onMessage(e) {
		this.received += 1;
		let t = e.data;
		if (t && typeof t == "object" && !Array.isArray(t) && "s" in t && Object.keys(t).length === 1 && (this.peers[e.from] = t.s, this.publishPeers()), this.store && this.messageAction) {
			let n = this.store.replace(/^#/, ""), r = this.getRootNode().getElementById?.(n) ?? document.getElementById(n);
			r && typeof r.dispatchAction == "function" && r.dispatchAction({
				type: this.messageAction,
				payload: {
					from: e.from,
					pseudo: e.pseudo,
					data: t && typeof t == "object" && "s" in t ? t.s : e.data
				}
			});
		}
		this.publishState();
	}
	queueShare(e) {
		if (this.client?.state.status !== "ready" || this.room && this.client.state.members.length < 2 || (this.pendingShare = { v: e }, this.sendTimer)) return;
		let t = 1e3 / Math.max(1, Math.min(60, this.rate)), n = Math.max(0, this.lastSent + t - Date.now());
		this.sendTimer = setTimeout(() => {
			this.sendTimer = null;
			let e = this.pendingShare;
			this.pendingShare = null, e && (this.lastSent = Date.now(), this.client?.send({ s: e.v }, { coalesce: !0 }).catch(() => void 0));
		}, n);
	}
	publishState() {
		let e = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
		if (!e) return;
		let t = this.getState();
		this.errorOverride && !t.error && (t.error = this.errorOverride), o(e, t);
	}
	publishPeers() {
		let e = (this.peersDataProvider || (this.id ? `${this.id}Peers` : "")).trim();
		e && (this.publishTimer ||= setTimeout(() => {
			this.publishTimer = null, o(e, s({ ...this.peers }));
		}, 0));
	}
	render() {
		return n``;
	}
};
h([i({ type: String })], _.prototype, "api", void 0), h([i({ type: String })], _.prototype, "artifact", void 0), h([i({
	type: String,
	attribute: "link-token"
})], _.prototype, "linkToken", void 0), h([i({ type: String })], _.prototype, "pseudo", void 0), h([i({ type: String })], _.prototype, "share", void 0), h([i({ type: Number })], _.prototype, "rate", void 0), h([i({ type: String })], _.prototype, "control", void 0), h([i({ type: String })], _.prototype, "room", void 0), h([i({ type: String })], _.prototype, "store", void 0), h([i({
	type: String,
	attribute: "message-action"
})], _.prototype, "messageAction", void 0), h([i({
	type: String,
	attribute: "out-data-provider"
})], _.prototype, "outDataProvider", void 0), h([i({
	type: String,
	attribute: "peers-data-provider"
})], _.prototype, "peersDataProvider", void 0), _ = h([r(g)], _);
function v(e) {
	return typeof e == "string" ? e : "";
}
export { u as RoomApiError, f as RoomClient, _ as SonicP2p };
