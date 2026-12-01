import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { i as setApiAccessToken, n as api } from "./api-gSiEXmg5.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AuthProvider-6-5gizdO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AuthContext = (0, import_react.createContext)(void 0);
function AuthProvider({ children }) {
	const [user, setUser] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const refresh = (0, import_react.useCallback)(async () => {
		try {
			setUser((await api("/api/auth/me")).user);
		} catch {
			try {
				const result = await api("/api/auth/refresh", { method: "POST" });
				setApiAccessToken(result.accessToken);
				setUser(result.user);
			} catch {
				setApiAccessToken(null);
				setUser(null);
			}
		} finally {
			setLoading(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		refresh();
	}, [refresh]);
	const value = (0, import_react.useMemo)(() => ({
		user,
		loading,
		refresh,
		login: async (email, password) => {
			const result = await api("/api/auth/login", {
				method: "POST",
				body: JSON.stringify({
					email,
					password
				})
			});
			setApiAccessToken(result.accessToken);
			setUser(result.user);
			return result.user;
		},
		signup: async (input) => {
			const result = await api("/api/auth/signup", {
				method: "POST",
				body: JSON.stringify(input)
			});
			setApiAccessToken(result.accessToken);
			setUser(result.user);
			return result.user;
		},
		logout: async () => {
			await api("/api/auth/logout", { method: "POST" });
			setApiAccessToken(null);
			setUser(null);
		}
	}), [
		user,
		loading,
		refresh
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthContext.Provider, {
		value,
		children
	});
}
function useAuth() {
	const context = (0, import_react.useContext)(AuthContext);
	if (!context) throw new Error("useAuth must be used inside AuthProvider.");
	return context;
}
//#endregion
export { useAuth as n, AuthProvider as t };
