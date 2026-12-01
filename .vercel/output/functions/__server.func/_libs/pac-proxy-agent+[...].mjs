import { i as __require, t as __commonJSMin } from "../_runtime.mjs";
import { r as require_build } from "./mongodb.mjs";
import { n as require_dist$3, o as require_src, t as require_dist$4 } from "./agent-base+[...].mjs";
import { t as require_dist$5 } from "./http-proxy-agent.mjs";
import { t as require_dist$6 } from "./https-proxy-agent.mjs";
import { t as require_dist$7 } from "./get-uri.mjs";
import { t as require_dist$8 } from "./degenerator+[...].mjs";
import { t as require_netmask } from "./netmask.mjs";
import { t as require_dist$9 } from "./@tootallnate/quickjs-emscripten+[...].mjs";
//#region node_modules/socks-proxy-agent/dist/index.js
var require_dist$2 = /* @__PURE__ */ __commonJSMin(((exports) => {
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
	exports.SocksProxyAgent = void 0;
	var socks_1 = require_build();
	var agent_base_1 = require_dist$3();
	var debug_1 = __importDefault(require_src());
	var dns = __importStar(__require("dns"));
	var net$1 = __importStar(__require("net"));
	var tls$1 = __importStar(__require("tls"));
	var url_1$1 = __require("url");
	var debug = (0, debug_1.default)("socks-proxy-agent");
	var setServernameFromNonIpHost = (options) => {
		if (options.servername === void 0 && options.host && !net$1.isIP(options.host)) return {
			...options,
			servername: options.host
		};
		return options;
	};
	function parseSocksURL(url) {
		let lookup = false;
		let type = 5;
		const host = url.hostname;
		const port = parseInt(url.port, 10) || 1080;
		switch (url.protocol.replace(":", "")) {
			case "socks4":
				lookup = true;
				type = 4;
				break;
			case "socks4a":
				type = 4;
				break;
			case "socks5":
				lookup = true;
				type = 5;
				break;
			case "socks":
				type = 5;
				break;
			case "socks5h":
				type = 5;
				break;
			default: throw new TypeError(`A "socks" protocol must be specified! Got: ${String(url.protocol)}`);
		}
		const proxy = {
			host,
			port,
			type
		};
		if (url.username) Object.defineProperty(proxy, "userId", {
			value: decodeURIComponent(url.username),
			enumerable: false
		});
		if (url.password != null) Object.defineProperty(proxy, "password", {
			value: decodeURIComponent(url.password),
			enumerable: false
		});
		return {
			lookup,
			proxy
		};
	}
	var SocksProxyAgent = class extends agent_base_1.Agent {
		constructor(uri, opts) {
			super(opts);
			const { proxy, lookup } = parseSocksURL(typeof uri === "string" ? new url_1$1.URL(uri) : uri);
			this.shouldLookup = lookup;
			this.proxy = proxy;
			this.timeout = opts?.timeout ?? null;
			this.socketOptions = opts?.socketOptions ?? null;
		}
		/**
		* Initiates a SOCKS connection to the specified SOCKS proxy server,
		* which in turn connects to the specified remote host and port.
		*/
		async connect(req, opts) {
			const { shouldLookup, proxy, timeout } = this;
			if (!opts.host) throw new Error("No `host` defined!");
			let { host } = opts;
			const { port, lookup: lookupFn = dns.lookup } = opts;
			if (shouldLookup) host = await new Promise((resolve, reject) => {
				lookupFn(host, {}, (err, res) => {
					if (err) reject(err);
					else resolve(res);
				});
			});
			const socksOpts = {
				proxy,
				destination: {
					host,
					port: typeof port === "number" ? port : parseInt(port, 10)
				},
				command: "connect",
				timeout: timeout ?? void 0,
				socket_options: this.socketOptions ?? void 0
			};
			const cleanup = (tlsSocket) => {
				req.destroy();
				socket.destroy();
				if (tlsSocket) tlsSocket.destroy();
			};
			debug("Creating socks proxy connection: %o", socksOpts);
			const { socket } = await socks_1.SocksClient.createConnection(socksOpts);
			debug("Successfully created socks proxy connection");
			if (timeout !== null) {
				socket.setTimeout(timeout);
				socket.on("timeout", () => cleanup());
			}
			if (opts.secureEndpoint) {
				debug("Upgrading socket connection to TLS");
				const tlsSocket = tls$1.connect({
					...omit(setServernameFromNonIpHost(opts), "host", "path", "port"),
					socket
				});
				tlsSocket.once("error", (error) => {
					debug("Socket TLS error", error.message);
					cleanup(tlsSocket);
				});
				return tlsSocket;
			}
			return socket;
		}
	};
	SocksProxyAgent.protocols = [
		"socks",
		"socks4",
		"socks4a",
		"socks5",
		"socks5h"
	];
	exports.SocksProxyAgent = SocksProxyAgent;
	function omit(obj, ...keys) {
		const ret = {};
		let key;
		for (key in obj) if (!keys.includes(key)) ret[key] = obj[key];
		return ret;
	}
}));
//#endregion
//#region node_modules/pac-resolver/dist/dateRange.js
var require_dateRange = /* @__PURE__ */ __commonJSMin(((exports) => {
	/**
	* If only a single value is specified (from each category: day, month, year), the
	* function returns a true value only on days that match that specification. If
	* both values are specified, the result is true between those times, including
	* bounds.
	*
	* Even though the examples don't show, the "GMT" parameter can be specified
	* in any of the 9 different call profiles, always as the last parameter.
	*
	* Examples:
	*
	* ``` js
	* dateRange(1)
	* true on the first day of each month, local timezone.
	*
	* dateRange(1, "GMT")
	* true on the first day of each month, GMT timezone.
	*
	* dateRange(1, 15)
	* true on the first half of each month.
	*
	* dateRange(24, "DEC")
	* true on 24th of December each year.
	*
	* dateRange(24, "DEC", 1995)
	* true on 24th of December, 1995.
	*
	* dateRange("JAN", "MAR")
	* true on the first quarter of the year.
	*
	* dateRange(1, "JUN", 15, "AUG")
	* true from June 1st until August 15th, each year (including June 1st and August
	* 15th).
	*
	* dateRange(1, "JUN", 15, 1995, "AUG", 1995)
	* true from June 1st, 1995, until August 15th, same year.
	*
	* dateRange("OCT", 1995, "MAR", 1996)
	* true from October 1995 until March 1996 (including the entire month of October
	* 1995 and March 1996).
	*
	* dateRange(1995)
	* true during the entire year 1995.
	*
	* dateRange(1995, 1997)
	* true from beginning of year 1995 until the end of year 1997.
	* ```
	*
	* dateRange(day)
	* dateRange(day1, day2)
	* dateRange(mon)
	* dateRange(month1, month2)
	* dateRange(year)
	* dateRange(year1, year2)
	* dateRange(day1, month1, day2, month2)
	* dateRange(month1, year1, month2, year2)
	* dateRange(day1, month1, year1, day2, month2, year2)
	* dateRange(day1, month1, year1, day2, month2, year2, gmt)
	*
	* @param {String} day is the day of month between 1 and 31 (as an integer).
	* @param {String} month is one of the month strings: JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC
	* @param {String} year is the full year number, for example 1995 (but not 95). Integer.
	* @param {String} gmt is either the string "GMT", which makes time comparison occur in GMT timezone; if left unspecified, times are taken to be in the local timezone.
	* @return {Boolean}
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	function dateRange() {
		return false;
	}
	exports.default = dateRange;
}));
//#endregion
//#region node_modules/pac-resolver/dist/dnsDomainIs.js
var require_dnsDomainIs = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	/**
	* Returns true iff the domain of hostname matches.
	*
	* Examples:
	*
	* ``` js
	* dnsDomainIs("www.netscape.com", ".netscape.com")
	*   // is true.
	*
	* dnsDomainIs("www", ".netscape.com")
	*   // is false.
	*
	* dnsDomainIs("www.mcom.com", ".netscape.com")
	*   // is false.
	* ```
	*
	*
	* @param {String} host is the hostname from the URL.
	* @param {String} domain is the domain name to test the hostname against.
	* @return {Boolean} true iff the domain of the hostname matches.
	*/
	function dnsDomainIs(host, domain) {
		host = String(host);
		domain = String(domain);
		return host.substr(domain.length * -1) === domain;
	}
	exports.default = dnsDomainIs;
}));
//#endregion
//#region node_modules/pac-resolver/dist/dnsDomainLevels.js
var require_dnsDomainLevels = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	/**
	* Returns the number (integer) of DNS domain levels (number of dots) in the
	* hostname.
	*
	* Examples:
	*
	* ``` js
	* dnsDomainLevels("www")
	*   // returns 0.
	* dnsDomainLevels("www.netscape.com")
	*   // returns 2.
	* ```
	*
	* @param {String} host is the hostname from the URL.
	* @return {Number} number of domain levels
	*/
	function dnsDomainLevels(host) {
		const match = String(host).match(/\./g);
		let levels = 0;
		if (match) levels = match.length;
		return levels;
	}
	exports.default = dnsDomainLevels;
}));
//#endregion
//#region node_modules/pac-resolver/dist/util.js
var require_util = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.isGMT = exports.dnsLookup = void 0;
	var dns_1 = __require("dns");
	function dnsLookup(host, opts) {
		return new Promise((resolve, reject) => {
			(0, dns_1.lookup)(host, opts, (err, res) => {
				if (err) reject(err);
				else resolve(res);
			});
		});
	}
	exports.dnsLookup = dnsLookup;
	function isGMT(v) {
		return v === "GMT";
	}
	exports.isGMT = isGMT;
}));
//#endregion
//#region node_modules/pac-resolver/dist/dnsResolve.js
var require_dnsResolve = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	var util_1 = require_util();
	/**
	* Resolves the given DNS hostname into an IP address, and returns it in the dot
	* separated format as a string.
	*
	* Example:
	*
	* ``` js
	* dnsResolve("home.netscape.com")
	*   // returns the string "198.95.249.79".
	* ```
	*
	* @param {String} host hostname to resolve
	* @return {String} resolved IP address
	*/
	async function dnsResolve(host) {
		const family = 4;
		try {
			const r = await (0, util_1.dnsLookup)(host, { family });
			if (typeof r === "string") return r;
		} catch (err) {}
		return null;
	}
	exports.default = dnsResolve;
}));
//#endregion
//#region node_modules/pac-resolver/dist/isInNet.js
var require_isInNet = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	var netmask_1 = require_netmask();
	var util_1 = require_util();
	/**
	* True iff the IP address of the host matches the specified IP address pattern.
	*
	* Pattern and mask specification is done the same way as for SOCKS configuration.
	*
	* Examples:
	*
	* ``` js
	* isInNet(host, "198.95.249.79", "255.255.255.255")
	*   // is true iff the IP address of host matches exactly 198.95.249.79.
	*
	* isInNet(host, "198.95.0.0", "255.255.0.0")
	*   // is true iff the IP address of the host matches 198.95.*.*.
	* ```
	*
	* @param {String} host a DNS hostname, or IP address. If a hostname is passed,
	*   it will be resoved into an IP address by this function.
	* @param {String} pattern an IP address pattern in the dot-separated format mask.
	* @param {String} mask for the IP address pattern informing which parts of the
	*   IP address should be matched against. 0 means ignore, 255 means match.
	* @return {Boolean}
	*/
	async function isInNet(host, pattern, mask) {
		const family = 4;
		try {
			const ip = await (0, util_1.dnsLookup)(host, { family });
			if (typeof ip === "string") return new netmask_1.Netmask(pattern, mask).contains(ip);
		} catch (err) {}
		return false;
	}
	exports.default = isInNet;
}));
//#endregion
//#region node_modules/pac-resolver/dist/isPlainHostName.js
var require_isPlainHostName = /* @__PURE__ */ __commonJSMin(((exports) => {
	/**
	* True iff there is no domain name in the hostname (no dots).
	*
	* Examples:
	*
	* ``` js
	* isPlainHostName("www")
	*   // is true.
	*
	* isPlainHostName("www.netscape.com")
	*   // is false.
	* ```
	*
	* @param {String} host The hostname from the URL (excluding port number).
	* @return {Boolean}
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	function isPlainHostName(host) {
		return !/\./.test(host);
	}
	exports.default = isPlainHostName;
}));
//#endregion
//#region node_modules/pac-resolver/dist/isResolvable.js
var require_isResolvable = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	var util_1 = require_util();
	/**
	* Tries to resolve the hostname. Returns true if succeeds.
	*
	* @param {String} host is the hostname from the URL.
	* @return {Boolean}
	*/
	async function isResolvable(host) {
		const family = 4;
		try {
			if (await (0, util_1.dnsLookup)(host, { family })) return true;
		} catch (err) {}
		return false;
	}
	exports.default = isResolvable;
}));
//#endregion
//#region node_modules/pac-resolver/dist/localHostOrDomainIs.js
var require_localHostOrDomainIs = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	/**
	* Is true if the hostname matches exactly the specified hostname, or if there is
	* no domain name part in the hostname, but the unqualified hostname matches.
	*
	* Examples:
	*
	* ``` js
	* localHostOrDomainIs("www.netscape.com", "www.netscape.com")
	*   // is true (exact match).
	*
	* localHostOrDomainIs("www", "www.netscape.com")
	*   // is true (hostname match, domain not specified).
	*
	* localHostOrDomainIs("www.mcom.com", "www.netscape.com")
	*   // is false (domain name mismatch).
	*
	* localHostOrDomainIs("home.netscape.com", "www.netscape.com")
	*   // is false (hostname mismatch).
	* ```
	*
	* @param {String} host the hostname from the URL.
	* @param {String} hostdom fully qualified hostname to match against.
	* @return {Boolean}
	*/
	function localHostOrDomainIs(host, hostdom) {
		const parts = host.split(".");
		const domparts = hostdom.split(".");
		let matches = true;
		for (let i = 0; i < parts.length; i++) if (parts[i] !== domparts[i]) {
			matches = false;
			break;
		}
		return matches;
	}
	exports.default = localHostOrDomainIs;
}));
//#endregion
//#region node_modules/pac-resolver/dist/ip.js
var require_ip = /* @__PURE__ */ __commonJSMin(((exports) => {
	var __importDefault = exports && exports.__importDefault || function(mod) {
		return mod && mod.__esModule ? mod : { "default": mod };
	};
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.ip = void 0;
	var os_1 = __importDefault(__require("os"));
	exports.ip = {
		address() {
			const interfaces = os_1.default.networkInterfaces();
			const family = normalizeFamily();
			const all = Object.values(interfaces).map((addrs = []) => {
				const addresses = addrs.filter((details) => {
					if (normalizeFamily(details.family) !== family || exports.ip.isLoopback(details.address)) return false;
					return true;
				});
				return addresses.length ? addresses[0].address : void 0;
			}).filter(Boolean);
			return !all.length ? exports.ip.loopback(family) : all[0];
		},
		isLoopback(addr) {
			return /^(::f{4}:)?127\.([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})/.test(addr) || /^fe80::1$/.test(addr) || /^::1$/.test(addr) || /^::$/.test(addr);
		},
		loopback(family) {
			family = normalizeFamily(family);
			if (family !== "ipv4" && family !== "ipv6") throw new Error("family must be ipv4 or ipv6");
			return family === "ipv4" ? "127.0.0.1" : "fe80::1";
		}
	};
	function normalizeFamily(family) {
		if (family === 4) return "ipv4";
		if (family === 6) return "ipv6";
		return family ? family.toLowerCase() : "ipv4";
	}
}));
//#endregion
//#region node_modules/pac-resolver/dist/myIpAddress.js
var require_myIpAddress = /* @__PURE__ */ __commonJSMin(((exports) => {
	var __importDefault = exports && exports.__importDefault || function(mod) {
		return mod && mod.__esModule ? mod : { "default": mod };
	};
	Object.defineProperty(exports, "__esModule", { value: true });
	var ip_1 = require_ip();
	var net_1 = __importDefault(__require("net"));
	/**
	* Returns the IP address of the host that the Navigator is running on, as
	* a string in the dot-separated integer format.
	*
	* Example:
	*
	* ``` js
	* myIpAddress()
	*   // would return the string "198.95.249.79" if you were running the
	*   // Navigator on that host.
	* ```
	*
	* @return {String} external IP address
	*/
	async function myIpAddress() {
		return new Promise((resolve, reject) => {
			const socket = net_1.default.connect({
				host: "8.8.8.8",
				port: 53
			});
			const onError = () => {
				resolve(ip_1.ip.address());
			};
			socket.once("error", onError);
			socket.once("connect", () => {
				socket.removeListener("error", onError);
				const addr = socket.address();
				socket.destroy();
				if (typeof addr === "string") resolve(addr);
				else if (addr.address) resolve(addr.address);
				else reject(/* @__PURE__ */ new Error("Expected a `string`"));
			});
		});
	}
	exports.default = myIpAddress;
}));
//#endregion
//#region node_modules/pac-resolver/dist/shExpMatch.js
var require_shExpMatch = /* @__PURE__ */ __commonJSMin(((exports) => {
	/**
	* Returns true if the string matches the specified shell
	* expression.
	*
	* Actually, currently the patterns are shell expressions,
	* not regular expressions.
	*
	* Examples:
	*
	* ``` js
	* shExpMatch("http://home.netscape.com/people/ari/index.html", "*\/ari/*")
	*   // is true.
	*
	* shExpMatch("http://home.netscape.com/people/montulli/index.html", "*\/ari/*")
	*   // is false.
	* ```
	*
	* @param {String} str is any string to compare (e.g. the URL, or the hostname).
	* @param {String} shexp is a shell expression to compare against.
	* @return {Boolean} true if the string matches the shell expression.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	function shExpMatch(str, shexp) {
		return toRegExp(shexp).test(str);
	}
	exports.default = shExpMatch;
	/**
	* Converts a "shell expression" to a JavaScript RegExp.
	*
	* @api private
	*/
	function toRegExp(str) {
		str = String(str).replace(/\./g, "\\.").replace(/\?/g, ".").replace(/\*/g, ".*");
		return new RegExp(`^${str}$`);
	}
}));
//#endregion
//#region node_modules/pac-resolver/dist/timeRange.js
var require_timeRange = /* @__PURE__ */ __commonJSMin(((exports) => {
	/**
	* True during (or between) the specified time(s).
	*
	* Even though the examples don't show it, this parameter may be present in
	* each of the different parameter profiles, always as the last parameter.
	*
	*
	* Examples:
	*
	* ``` js
	* timerange(12)
	* true from noon to 1pm.
	*
	* timerange(12, 13)
	* same as above.
	*
	* timerange(12, "GMT")
	* true from noon to 1pm, in GMT timezone.
	*
	* timerange(9, 17)
	* true from 9am to 5pm.
	*
	* timerange(8, 30, 17, 00)
	* true from 8:30am to 5:00pm.
	*
	* timerange(0, 0, 0, 0, 0, 30)
	* true between midnight and 30 seconds past midnight.
	* ```
	*
	* timeRange(hour)
	* timeRange(hour1, hour2)
	* timeRange(hour1, min1, hour2, min2)
	* timeRange(hour1, min1, sec1, hour2, min2, sec2)
	* timeRange(hour1, min1, sec1, hour2, min2, sec2, gmt)
	*
	* @param {String} hour is the hour from 0 to 23. (0 is midnight, 23 is 11 pm.)
	* @param {String} min minutes from 0 to 59.
	* @param {String} sec seconds from 0 to 59.
	* @param {String} gmt either the string "GMT" for GMT timezone, or not specified, for local timezone.
	* @return {Boolean}
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	function timeRange() {
		const args = Array.prototype.slice.call(arguments);
		const lastArg = args.pop();
		const useGMTzone = lastArg === "GMT";
		const currentDate = /* @__PURE__ */ new Date();
		if (!useGMTzone) args.push(lastArg);
		let result = false;
		const noOfArgs = args.length;
		const numericArgs = args.map((n) => parseInt(n, 10));
		if (noOfArgs === 1) result = getCurrentHour(useGMTzone, currentDate) === numericArgs[0];
		else if (noOfArgs === 2) {
			const currentHour = getCurrentHour(useGMTzone, currentDate);
			result = numericArgs[0] <= currentHour && currentHour < numericArgs[1];
		} else if (noOfArgs === 4) result = valueInRange(secondsElapsedToday(numericArgs[0], numericArgs[1], 0), secondsElapsedToday(getCurrentHour(useGMTzone, currentDate), getCurrentMinute(useGMTzone, currentDate), 0), secondsElapsedToday(numericArgs[2], numericArgs[3], 59));
		else if (noOfArgs === 6) result = valueInRange(secondsElapsedToday(numericArgs[0], numericArgs[1], numericArgs[2]), secondsElapsedToday(getCurrentHour(useGMTzone, currentDate), getCurrentMinute(useGMTzone, currentDate), getCurrentSecond(useGMTzone, currentDate)), secondsElapsedToday(numericArgs[3], numericArgs[4], numericArgs[5]));
		return result;
	}
	exports.default = timeRange;
	function secondsElapsedToday(hh, mm, ss) {
		return hh * 3600 + mm * 60 + ss;
	}
	function getCurrentHour(gmt, currentDate) {
		return gmt ? currentDate.getUTCHours() : currentDate.getHours();
	}
	function getCurrentMinute(gmt, currentDate) {
		return gmt ? currentDate.getUTCMinutes() : currentDate.getMinutes();
	}
	function getCurrentSecond(gmt, currentDate) {
		return gmt ? currentDate.getUTCSeconds() : currentDate.getSeconds();
	}
	function valueInRange(start, value, finish) {
		return start <= value && value <= finish;
	}
}));
//#endregion
//#region node_modules/pac-resolver/dist/weekdayRange.js
var require_weekdayRange = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	var util_1 = require_util();
	var weekdays = [
		"SUN",
		"MON",
		"TUE",
		"WED",
		"THU",
		"FRI",
		"SAT"
	];
	/**
	* Only the first parameter is mandatory. Either the second, the third, or both
	* may be left out.
	*
	* If only one parameter is present, the function yeilds a true value on the
	* weekday that the parameter represents. If the string "GMT" is specified as
	* a second parameter, times are taken to be in GMT, otherwise in local timezone.
	*
	* If both wd1 and wd1 are defined, the condition is true if the current weekday
	* is in between those two weekdays. Bounds are inclusive. If the "GMT" parameter
	* is specified, times are taken to be in GMT, otherwise the local timezone is
	* used.
	*
	* Valid "weekday strings" are:
	*
	*     SUN MON TUE WED THU FRI SAT
	*
	* Examples:
	*
	* ``` js
	* weekdayRange("MON", "FRI")
	* true Monday trhough Friday (local timezone).
	*
	* weekdayRange("MON", "FRI", "GMT")
	* same as above, but GMT timezone.
	*
	* weekdayRange("SAT")
	* true on Saturdays local time.
	*
	* weekdayRange("SAT", "GMT")
	* true on Saturdays GMT time.
	*
	* weekdayRange("FRI", "MON")
	* true Friday through Monday (note, order does matter!).
	* ```
	*
	*
	* @param {String} wd1 one of the weekday strings.
	* @param {String} wd2 one of the weekday strings.
	* @param {String} gmt is either the string: GMT or is left out.
	* @return {Boolean}
	*/
	function weekdayRange(wd1, wd2, gmt) {
		let useGMTzone = false;
		let wd1Index = -1;
		let wd2Index = -1;
		let wd2IsGmt = false;
		if ((0, util_1.isGMT)(gmt)) useGMTzone = true;
		else if ((0, util_1.isGMT)(wd2)) {
			useGMTzone = true;
			wd2IsGmt = true;
		}
		wd1Index = weekdays.indexOf(wd1);
		if (!wd2IsGmt && isWeekday(wd2)) wd2Index = weekdays.indexOf(wd2);
		const todaysDay = getTodaysDay(useGMTzone);
		let result;
		if (wd2Index < 0) result = todaysDay === wd1Index;
		else if (wd1Index <= wd2Index) result = valueInRange(wd1Index, todaysDay, wd2Index);
		else result = valueInRange(wd1Index, todaysDay, 6) || valueInRange(0, todaysDay, wd2Index);
		return result;
	}
	exports.default = weekdayRange;
	function getTodaysDay(gmt) {
		return gmt ? (/* @__PURE__ */ new Date()).getUTCDay() : (/* @__PURE__ */ new Date()).getDay();
	}
	function valueInRange(start, value, finish) {
		return start <= value && value <= finish;
	}
	function isWeekday(v) {
		if (!v) return false;
		return weekdays.includes(v);
	}
}));
//#endregion
//#region node_modules/pac-resolver/dist/index.js
var require_dist$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	var __importDefault = exports && exports.__importDefault || function(mod) {
		return mod && mod.__esModule ? mod : { "default": mod };
	};
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.sandbox = exports.createPacResolver = void 0;
	var degenerator_1 = require_dist$8();
	/**
	* Built-in PAC functions.
	*/
	var dateRange_1 = __importDefault(require_dateRange());
	var dnsDomainIs_1 = __importDefault(require_dnsDomainIs());
	var dnsDomainLevels_1 = __importDefault(require_dnsDomainLevels());
	var dnsResolve_1 = __importDefault(require_dnsResolve());
	var isInNet_1 = __importDefault(require_isInNet());
	var isPlainHostName_1 = __importDefault(require_isPlainHostName());
	var isResolvable_1 = __importDefault(require_isResolvable());
	var localHostOrDomainIs_1 = __importDefault(require_localHostOrDomainIs());
	var myIpAddress_1 = __importDefault(require_myIpAddress());
	var shExpMatch_1 = __importDefault(require_shExpMatch());
	var timeRange_1 = __importDefault(require_timeRange());
	var weekdayRange_1 = __importDefault(require_weekdayRange());
	/**
	* Returns an asynchronous `FindProxyForURL()` function
	* from the given JS string (from a PAC file).
	*/
	function createPacResolver(qjs, _str, _opts = {}) {
		const str = Buffer.isBuffer(_str) ? _str.toString("utf8") : _str;
		const context = {
			...exports.sandbox,
			..._opts.sandbox
		};
		const opts = {
			filename: "proxy.pac",
			names: Object.keys(context).filter((k) => isAsyncFunction(context[k])),
			..._opts,
			sandbox: context
		};
		const resolver = (0, degenerator_1.compile)(qjs, str, "FindProxyForURL", opts);
		function FindProxyForURL(url, _host) {
			const urlObj = typeof url === "string" ? new URL(url) : url;
			const host = _host || urlObj.hostname;
			if (!host) throw new TypeError("Could not determine `host`");
			return resolver(urlObj.href, host);
		}
		Object.defineProperty(FindProxyForURL, "toString", {
			value: () => resolver.toString(),
			enumerable: false
		});
		return FindProxyForURL;
	}
	exports.createPacResolver = createPacResolver;
	exports.sandbox = Object.freeze({
		alert: (message = "") => console.log("%s", message),
		dateRange: dateRange_1.default,
		dnsDomainIs: dnsDomainIs_1.default,
		dnsDomainLevels: dnsDomainLevels_1.default,
		dnsResolve: dnsResolve_1.default,
		isInNet: isInNet_1.default,
		isPlainHostName: isPlainHostName_1.default,
		isResolvable: isResolvable_1.default,
		localHostOrDomainIs: localHostOrDomainIs_1.default,
		myIpAddress: myIpAddress_1.default,
		shExpMatch: shExpMatch_1.default,
		timeRange: timeRange_1.default,
		weekdayRange: weekdayRange_1.default
	});
	function isAsyncFunction(v) {
		if (typeof v !== "function") return false;
		if (v.constructor.name === "AsyncFunction") return true;
		if (String(v).indexOf("__awaiter(") !== -1) return true;
		return Boolean(v.async);
	}
}));
//#endregion
//#region node_modules/pac-proxy-agent/dist/index.js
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
	exports.PacProxyAgent = void 0;
	var net = __importStar(__require("net"));
	var tls = __importStar(__require("tls"));
	var crypto = __importStar(__require("crypto"));
	var events_1 = __require("events");
	var debug_1 = __importDefault(require_src());
	var url_1 = __require("url");
	var agent_base_1 = require_dist$4();
	var get_uri_1 = require_dist$7();
	var pac_resolver_1 = require_dist$1();
	var quickjs_emscripten_1 = require_dist$9();
	var debug = (0, debug_1.default)("pac-proxy-agent");
	var setServernameFromNonIpHost = (options) => {
		if (options.servername === void 0 && options.host && !net.isIP(options.host)) return {
			...options,
			servername: options.host
		};
		return options;
	};
	/**
	* The `PacProxyAgent` class.
	*
	* A few different "protocol" modes are supported (supported protocols are
	* backed by the `get-uri` module):
	*
	*   - "pac+data", "data" - refers to an embedded "data:" URI
	*   - "pac+file", "file" - refers to a local file
	*   - "pac+ftp", "ftp" - refers to a file located on an FTP server
	*   - "pac+http", "http" - refers to an HTTP endpoint
	*   - "pac+https", "https" - refers to an HTTPS endpoint
	*/
	var PacProxyAgent = class extends agent_base_1.Agent {
		constructor(uri, opts) {
			super(opts);
			this.clearResolverPromise = () => {
				this.resolverPromise = void 0;
			};
			const uriStr = typeof uri === "string" ? uri : uri.href;
			this.uri = new url_1.URL(uriStr.replace(/^pac\+/i, ""));
			debug("Creating PacProxyAgent with URI %o", this.uri.href);
			this.opts = { ...opts };
			this.cache = void 0;
			this.resolver = void 0;
			this.resolverHash = "";
			this.resolverPromise = void 0;
			if (!this.opts.filename) this.opts.filename = this.uri.href;
		}
		/**
		* Loads the PAC proxy file from the source if necessary, and returns
		* a generated `FindProxyForURL()` resolver function to use.
		*/
		getResolver() {
			if (!this.resolverPromise) {
				this.resolverPromise = this.loadResolver();
				this.resolverPromise.then(this.clearResolverPromise, this.clearResolverPromise);
			}
			return this.resolverPromise;
		}
		async loadResolver() {
			try {
				const [qjs, code] = await Promise.all([(0, quickjs_emscripten_1.getQuickJS)(), this.loadPacFile()]);
				const hash = crypto.createHash("sha1").update(code).digest("hex");
				if (this.resolver && this.resolverHash === hash) {
					debug("Same sha1 hash for code - contents have not changed, reusing previous proxy resolver");
					return this.resolver;
				}
				debug("Creating new proxy resolver instance");
				this.resolver = (0, pac_resolver_1.createPacResolver)(qjs, code, this.opts);
				this.resolverHash = hash;
				return this.resolver;
			} catch (err) {
				if (this.resolver && err.code === "ENOTMODIFIED") {
					debug("Got ENOTMODIFIED response, reusing previous proxy resolver");
					return this.resolver;
				}
				throw err;
			}
		}
		/**
		* Loads the contents of the PAC proxy file.
		*
		* @api private
		*/
		async loadPacFile() {
			debug("Loading PAC file: %o", this.uri);
			const rs = await (0, get_uri_1.getUri)(this.uri, {
				...this.opts,
				cache: this.cache
			});
			debug("Got `Readable` instance for URI");
			this.cache = rs;
			const buf = await (0, agent_base_1.toBuffer)(rs);
			debug("Read %o byte PAC file from URI", buf.length);
			return buf.toString("utf8");
		}
		/**
		* Called when the node-core HTTP client library is creating a new HTTP request.
		*/
		async connect(req, opts) {
			const { secureEndpoint } = opts;
			const isWebSocket = req.getHeader("upgrade") === "websocket";
			const resolver = await this.getResolver();
			const protocol = secureEndpoint ? "https:" : "http:";
			const host = opts.host && net.isIPv6(opts.host) ? `[${opts.host}]` : opts.host;
			const defaultPort = secureEndpoint ? 443 : 80;
			const url = Object.assign(new url_1.URL(req.path, `${protocol}//${host}`), defaultPort ? void 0 : { port: opts.port });
			debug("url: %s", url);
			let result = await resolver(url);
			if (!result) result = "DIRECT";
			const proxies = String(result).trim().split(/\s*;\s*/g).filter(Boolean);
			if (this.opts.fallbackToDirect && !proxies.includes("DIRECT")) proxies.push("DIRECT");
			for (const proxy of proxies) {
				let agent = null;
				let socket = null;
				const [type, target] = proxy.split(/\s+/);
				debug("Attempting to use proxy: %o", proxy);
				if (type === "DIRECT") if (secureEndpoint) socket = tls.connect(setServernameFromNonIpHost(opts));
				else socket = net.connect(opts);
				else if (type === "SOCKS" || type === "SOCKS5") {
					const { SocksProxyAgent } = await Promise.resolve().then(() => __importStar(require_dist$2()));
					agent = new SocksProxyAgent(`socks://${target}`, this.opts);
				} else if (type === "SOCKS4") {
					const { SocksProxyAgent } = await Promise.resolve().then(() => __importStar(require_dist$2()));
					agent = new SocksProxyAgent(`socks4a://${target}`, this.opts);
				} else if (type === "PROXY" || type === "HTTP" || type === "HTTPS") {
					const proxyURL = `${type === "HTTPS" ? "https" : "http"}://${target}`;
					if (secureEndpoint || isWebSocket) {
						const { HttpsProxyAgent } = await Promise.resolve().then(() => __importStar(require_dist$6()));
						agent = new HttpsProxyAgent(proxyURL, this.opts);
					} else {
						const { HttpProxyAgent } = await Promise.resolve().then(() => __importStar(require_dist$5()));
						agent = new HttpProxyAgent(proxyURL, this.opts);
					}
				}
				try {
					if (socket) {
						await (0, events_1.once)(socket, "connect");
						req.emit("proxy", {
							proxy,
							socket
						});
						return socket;
					}
					if (agent) {
						const s = await agent.connect(req, opts);
						if (!(s instanceof net.Socket)) throw new Error("Expected a `net.Socket` to be returned from agent");
						req.emit("proxy", {
							proxy,
							socket: s
						});
						return s;
					}
					throw new Error(`Could not determine proxy type for: ${proxy}`);
				} catch (err) {
					debug("Got error for proxy %o: %o", proxy, err);
					req.emit("proxy", {
						proxy,
						error: err
					});
				}
			}
			throw new Error(`Failed to establish a socket connection to proxies: ${JSON.stringify(proxies)}`);
		}
	};
	PacProxyAgent.protocols = [
		"pac+data",
		"pac+file",
		"pac+ftp",
		"pac+http",
		"pac+https"
	];
	exports.PacProxyAgent = PacProxyAgent;
}));
//#endregion
export { require_dist$2 as n, require_dist as t };
