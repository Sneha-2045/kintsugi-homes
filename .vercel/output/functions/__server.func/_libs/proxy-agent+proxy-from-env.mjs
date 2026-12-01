import { i as __require, t as __commonJSMin } from "../_runtime.mjs";
import { i as require_dist$1, o as require_src } from "./agent-base+[...].mjs";
import { t as require_lru_cache } from "./lru-cache.mjs";
import { t as require_dist$2 } from "./http-proxy-agent.mjs";
import { n as require_dist$3 } from "./https-proxy-agent.mjs";
import { n as require_dist$4, t as require_dist$5 } from "./pac-proxy-agent+[...].mjs";
//#region node_modules/proxy-agent/node_modules/proxy-from-env/index.js
var require_proxy_from_env = /* @__PURE__ */ __commonJSMin(((exports) => {
	var parseUrl = __require("url").parse;
	var DEFAULT_PORTS = {
		ftp: 21,
		gopher: 70,
		http: 80,
		https: 443,
		ws: 80,
		wss: 443
	};
	var stringEndsWith = String.prototype.endsWith || function(s) {
		return s.length <= this.length && this.indexOf(s, this.length - s.length) !== -1;
	};
	/**
	* @param {string|object} url - The URL, or the result from url.parse.
	* @return {string} The URL of the proxy that should handle the request to the
	*  given URL. If no proxy is set, this will be an empty string.
	*/
	function getProxyForUrl(url) {
		var parsedUrl = typeof url === "string" ? parseUrl(url) : url || {};
		var proto = parsedUrl.protocol;
		var hostname = parsedUrl.host;
		var port = parsedUrl.port;
		if (typeof hostname !== "string" || !hostname || typeof proto !== "string") return "";
		proto = proto.split(":", 1)[0];
		hostname = hostname.replace(/:\d*$/, "");
		port = parseInt(port) || DEFAULT_PORTS[proto] || 0;
		if (!shouldProxy(hostname, port)) return "";
		var proxy = getEnv("npm_config_" + proto + "_proxy") || getEnv(proto + "_proxy") || getEnv("npm_config_proxy") || getEnv("all_proxy");
		if (proxy && proxy.indexOf("://") === -1) proxy = proto + "://" + proxy;
		return proxy;
	}
	/**
	* Determines whether a given URL should be proxied.
	*
	* @param {string} hostname - The host name of the URL.
	* @param {number} port - The effective port of the URL.
	* @returns {boolean} Whether the given URL should be proxied.
	* @private
	*/
	function shouldProxy(hostname, port) {
		var NO_PROXY = (getEnv("npm_config_no_proxy") || getEnv("no_proxy")).toLowerCase();
		if (!NO_PROXY) return true;
		if (NO_PROXY === "*") return false;
		return NO_PROXY.split(/[,\s]/).every(function(proxy) {
			if (!proxy) return true;
			var parsedProxy = proxy.match(/^(.+):(\d+)$/);
			var parsedProxyHostname = parsedProxy ? parsedProxy[1] : proxy;
			var parsedProxyPort = parsedProxy ? parseInt(parsedProxy[2]) : 0;
			if (parsedProxyPort && parsedProxyPort !== port) return true;
			if (!/^[.*]/.test(parsedProxyHostname)) return hostname !== parsedProxyHostname;
			if (parsedProxyHostname.charAt(0) === "*") parsedProxyHostname = parsedProxyHostname.slice(1);
			return !stringEndsWith.call(hostname, parsedProxyHostname);
		});
	}
	/**
	* Get the value for an environment variable.
	*
	* @param {string} key - The name of the environment variable.
	* @return {string} The value of the environment variable.
	* @private
	*/
	function getEnv(key) {
		return process.env[key.toLowerCase()] || process.env[key.toUpperCase()] || "";
	}
	exports.getProxyForUrl = getProxyForUrl;
}));
//#endregion
//#region node_modules/proxy-agent/dist/index.js
var require_dist = /* @__PURE__ */ __commonJSMin(((exports) => {
	var __createBinding = exports && exports.__createBinding || (Object.create ? (function(o, m, k, k2) {
		if (k2 === void 0) k2 = k;
		var desc = Object.getOwnPropertyDescriptor(m, k);
		if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) desc = {
			enumerable: true,
			get: function() {
				return m[k];
			}
		};
		Object.defineProperty(o, k2, desc);
	}) : (function(o, m, k, k2) {
		if (k2 === void 0) k2 = k;
		o[k2] = m[k];
	}));
	var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? (function(o, v) {
		Object.defineProperty(o, "default", {
			enumerable: true,
			value: v
		});
	}) : function(o, v) {
		o["default"] = v;
	});
	var __importStar = exports && exports.__importStar || function(mod) {
		if (mod && mod.__esModule) return mod;
		var result = {};
		if (mod != null) {
			for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
		}
		__setModuleDefault(result, mod);
		return result;
	};
	var __importDefault = exports && exports.__importDefault || function(mod) {
		return mod && mod.__esModule ? mod : { "default": mod };
	};
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.ProxyAgent = exports.proxies = void 0;
	var http = __importStar(__require("http"));
	var https = __importStar(__require("https"));
	var url_1 = __require("url");
	var lru_cache_1 = __importDefault(require_lru_cache());
	var agent_base_1 = require_dist$1();
	var debug_1 = __importDefault(require_src());
	var proxy_from_env_1 = require_proxy_from_env();
	var debug = (0, debug_1.default)("proxy-agent");
	/**
	* Shorthands for built-in supported types.
	* Lazily loaded since some of these imports can be quite expensive
	* (in particular, pac-proxy-agent).
	*/
	var wellKnownAgents = {
		http: async () => (await Promise.resolve().then(() => __importStar(require_dist$2()))).HttpProxyAgent,
		https: async () => (await Promise.resolve().then(() => __importStar(require_dist$3()))).HttpsProxyAgent,
		socks: async () => (await Promise.resolve().then(() => __importStar(require_dist$4()))).SocksProxyAgent,
		pac: async () => (await Promise.resolve().then(() => __importStar(require_dist$5()))).PacProxyAgent
	};
	/**
	* Supported proxy types.
	*/
	exports.proxies = {
		http: [wellKnownAgents.http, wellKnownAgents.https],
		https: [wellKnownAgents.http, wellKnownAgents.https],
		socks: [wellKnownAgents.socks, wellKnownAgents.socks],
		socks4: [wellKnownAgents.socks, wellKnownAgents.socks],
		socks4a: [wellKnownAgents.socks, wellKnownAgents.socks],
		socks5: [wellKnownAgents.socks, wellKnownAgents.socks],
		socks5h: [wellKnownAgents.socks, wellKnownAgents.socks],
		"pac+data": [wellKnownAgents.pac, wellKnownAgents.pac],
		"pac+file": [wellKnownAgents.pac, wellKnownAgents.pac],
		"pac+ftp": [wellKnownAgents.pac, wellKnownAgents.pac],
		"pac+http": [wellKnownAgents.pac, wellKnownAgents.pac],
		"pac+https": [wellKnownAgents.pac, wellKnownAgents.pac]
	};
	function isValidProtocol(v) {
		return Object.keys(exports.proxies).includes(v);
	}
	/**
	* Uses the appropriate `Agent` subclass based off of the "proxy"
	* environment variables that are currently set.
	*
	* An LRU cache is used, to prevent unnecessary creation of proxy
	* `http.Agent` instances.
	*/
	var ProxyAgent = class extends agent_base_1.Agent {
		constructor(opts) {
			super(opts);
			/**
			* Cache for `Agent` instances.
			*/
			this.cache = new lru_cache_1.default({
				max: 20,
				dispose: (agent) => agent.destroy()
			});
			debug("Creating new ProxyAgent instance: %o", opts);
			this.connectOpts = opts;
			this.httpAgent = opts?.httpAgent || new http.Agent(opts);
			this.httpsAgent = opts?.httpsAgent || new https.Agent(opts);
			this.getProxyForUrl = opts?.getProxyForUrl || proxy_from_env_1.getProxyForUrl;
		}
		async connect(req, opts) {
			const { secureEndpoint } = opts;
			const isWebSocket = req.getHeader("upgrade") === "websocket";
			const protocol = secureEndpoint ? isWebSocket ? "wss:" : "https:" : isWebSocket ? "ws:" : "http:";
			const host = req.getHeader("host");
			const url = new url_1.URL(req.path, `${protocol}//${host}`).href;
			const proxy = await this.getProxyForUrl(url, req);
			if (!proxy) {
				debug("Proxy not enabled for URL: %o", url);
				return secureEndpoint ? this.httpsAgent : this.httpAgent;
			}
			debug("Request URL: %o", url);
			debug("Proxy URL: %o", proxy);
			const cacheKey = `${protocol}+${proxy}`;
			let agent = this.cache.get(cacheKey);
			if (!agent) {
				const proxyProto = new url_1.URL(proxy).protocol.replace(":", "");
				if (!isValidProtocol(proxyProto)) throw new Error(`Unsupported protocol for proxy URL: ${proxy}`);
				agent = new (await (exports.proxies[proxyProto][secureEndpoint || isWebSocket ? 1 : 0]()))(proxy, this.connectOpts);
				this.cache.set(cacheKey, agent);
			} else debug("Cache hit for proxy URL: %o", proxy);
			return agent;
		}
		destroy() {
			for (const agent of this.cache.values()) agent.destroy();
			super.destroy();
		}
	};
	exports.ProxyAgent = ProxyAgent;
}));
//#endregion
export { require_dist as t };
