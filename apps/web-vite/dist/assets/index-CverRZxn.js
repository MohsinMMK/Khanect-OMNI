(function () {
  const s = document.createElement("link").relList;
  if (s && s.supports && s.supports("modulepreload")) return;
  for (const f of document.querySelectorAll('link[rel="modulepreload"]')) o(f);
  new MutationObserver((f) => {
    for (const d of f)
      if (d.type === "childList")
        for (const v of d.addedNodes) v.tagName === "LINK" && v.rel === "modulepreload" && o(v);
  }).observe(document, { childList: !0, subtree: !0 });
  function c(f) {
    const d = {};
    return (
      f.integrity && (d.integrity = f.integrity),
      f.referrerPolicy && (d.referrerPolicy = f.referrerPolicy),
      f.crossOrigin === "use-credentials"
        ? (d.credentials = "include")
        : f.crossOrigin === "anonymous"
          ? (d.credentials = "omit")
          : (d.credentials = "same-origin"),
      d
    );
  }
  function o(f) {
    if (f.ep) return;
    f.ep = !0;
    const d = c(f);
    fetch(f.href, d);
  }
})();
function _m(u) {
  return u && u.__esModule && Object.prototype.hasOwnProperty.call(u, "default") ? u.default : u;
}
var oo = { exports: {} },
  au = {};
var Yh;
function v0() {
  if (Yh) return au;
  Yh = 1;
  var u = Symbol.for("react.transitional.element"),
    s = Symbol.for("react.fragment");
  function c(o, f, d) {
    var v = null;
    if ((d !== void 0 && (v = "" + d), f.key !== void 0 && (v = "" + f.key), "key" in f)) {
      d = {};
      for (var p in f) p !== "key" && (d[p] = f[p]);
    } else d = f;
    return ((f = d.ref), { $$typeof: u, type: o, key: v, ref: f !== void 0 ? f : null, props: d });
  }
  return ((au.Fragment = s), (au.jsx = c), (au.jsxs = c), au);
}
var Gh;
function y0() {
  return (Gh || ((Gh = 1), (oo.exports = v0())), oo.exports);
}
var I = y0(),
  fo = { exports: {} },
  it = {};
var Xh;
function p0() {
  if (Xh) return it;
  Xh = 1;
  var u = Symbol.for("react.transitional.element"),
    s = Symbol.for("react.portal"),
    c = Symbol.for("react.fragment"),
    o = Symbol.for("react.strict_mode"),
    f = Symbol.for("react.profiler"),
    d = Symbol.for("react.consumer"),
    v = Symbol.for("react.context"),
    p = Symbol.for("react.forward_ref"),
    y = Symbol.for("react.suspense"),
    m = Symbol.for("react.memo"),
    S = Symbol.for("react.lazy"),
    g = Symbol.for("react.activity"),
    b = Symbol.iterator;
  function M(T) {
    return T === null || typeof T != "object"
      ? null
      : ((T = (b && T[b]) || T["@@iterator"]), typeof T == "function" ? T : null);
  }
  var A = {
      isMounted: function () {
        return !1;
      },
      enqueueForceUpdate: function () {},
      enqueueReplaceState: function () {},
      enqueueSetState: function () {},
    },
    L = Object.assign,
    H = {};
  function D(T, j, Q) {
    ((this.props = T), (this.context = j), (this.refs = H), (this.updater = Q || A));
  }
  ((D.prototype.isReactComponent = {}),
    (D.prototype.setState = function (T, j) {
      if (typeof T != "object" && typeof T != "function" && T != null)
        throw Error(
          "takes an object of state variables to update or a function which returns an object of state variables.",
        );
      this.updater.enqueueSetState(this, T, j, "setState");
    }),
    (D.prototype.forceUpdate = function (T) {
      this.updater.enqueueForceUpdate(this, T, "forceUpdate");
    }));
  function Y() {}
  Y.prototype = D.prototype;
  function X(T, j, Q) {
    ((this.props = T), (this.context = j), (this.refs = H), (this.updater = Q || A));
  }
  var V = (X.prototype = new Y());
  ((V.constructor = X), L(V, D.prototype), (V.isPureReactComponent = !0));
  var k = Array.isArray;
  function W() {}
  var w = { H: null, A: null, T: null, S: null },
    J = Object.prototype.hasOwnProperty;
  function K(T, j, Q) {
    var Z = Q.ref;
    return { $$typeof: u, type: T, key: j, ref: Z !== void 0 ? Z : null, props: Q };
  }
  function lt(T, j) {
    return K(T.type, j, T.props);
  }
  function P(T) {
    return typeof T == "object" && T !== null && T.$$typeof === u;
  }
  function ft(T) {
    var j = { "=": "=0", ":": "=2" };
    return (
      "$" +
      T.replace(/[=:]/g, function (Q) {
        return j[Q];
      })
    );
  }
  var pt = /\/+/g;
  function Ht(T, j) {
    return typeof T == "object" && T !== null && T.key != null ? ft("" + T.key) : j.toString(36);
  }
  function At(T) {
    switch (T.status) {
      case "fulfilled":
        return T.value;
      case "rejected":
        throw T.reason;
      default:
        switch (
          (typeof T.status == "string"
            ? T.then(W, W)
            : ((T.status = "pending"),
              T.then(
                function (j) {
                  T.status === "pending" && ((T.status = "fulfilled"), (T.value = j));
                },
                function (j) {
                  T.status === "pending" && ((T.status = "rejected"), (T.reason = j));
                },
              )),
          T.status)
        ) {
          case "fulfilled":
            return T.value;
          case "rejected":
            throw T.reason;
        }
    }
    throw T;
  }
  function U(T, j, Q, Z, ut) {
    var ot = typeof T;
    (ot === "undefined" || ot === "boolean") && (T = null);
    var mt = !1;
    if (T === null) mt = !0;
    else
      switch (ot) {
        case "bigint":
        case "string":
        case "number":
          mt = !0;
          break;
        case "object":
          switch (T.$$typeof) {
            case u:
            case s:
              mt = !0;
              break;
            case S:
              return ((mt = T._init), U(mt(T._payload), j, Q, Z, ut));
          }
      }
    if (mt)
      return (
        (ut = ut(T)),
        (mt = Z === "" ? "." + Ht(T, 0) : Z),
        k(ut)
          ? ((Q = ""),
            mt != null && (Q = mt.replace(pt, "$&/") + "/"),
            U(ut, j, Q, "", function (je) {
              return je;
            }))
          : ut != null &&
            (P(ut) &&
              (ut = lt(
                ut,
                Q +
                  (ut.key == null || (T && T.key === ut.key)
                    ? ""
                    : ("" + ut.key).replace(pt, "$&/") + "/") +
                  mt,
              )),
            j.push(ut)),
        1
      );
    mt = 0;
    var wt = Z === "" ? "." : Z + ":";
    if (k(T))
      for (var Dt = 0; Dt < T.length; Dt++)
        ((Z = T[Dt]), (ot = wt + Ht(Z, Dt)), (mt += U(Z, j, Q, ot, ut)));
    else if (((Dt = M(T)), typeof Dt == "function"))
      for (T = Dt.call(T), Dt = 0; !(Z = T.next()).done; )
        ((Z = Z.value), (ot = wt + Ht(Z, Dt++)), (mt += U(Z, j, Q, ot, ut)));
    else if (ot === "object") {
      if (typeof T.then == "function") return U(At(T), j, Q, Z, ut);
      throw (
        (j = String(T)),
        Error(
          "Objects are not valid as a React child (found: " +
            (j === "[object Object]" ? "object with keys {" + Object.keys(T).join(", ") + "}" : j) +
            "). If you meant to render a collection of children, use an array instead.",
        )
      );
    }
    return mt;
  }
  function G(T, j, Q) {
    if (T == null) return T;
    var Z = [],
      ut = 0;
    return (
      U(T, Z, "", "", function (ot) {
        return j.call(Q, ot, ut++);
      }),
      Z
    );
  }
  function et(T) {
    if (T._status === -1) {
      var j = T._result;
      ((j = j()),
        j.then(
          function (Q) {
            (T._status === 0 || T._status === -1) && ((T._status = 1), (T._result = Q));
          },
          function (Q) {
            (T._status === 0 || T._status === -1) && ((T._status = 2), (T._result = Q));
          },
        ),
        T._status === -1 && ((T._status = 0), (T._result = j)));
    }
    if (T._status === 1) return T._result.default;
    throw T._result;
  }
  var Mt =
      typeof reportError == "function"
        ? reportError
        : function (T) {
            if (typeof window == "object" && typeof window.ErrorEvent == "function") {
              var j = new window.ErrorEvent("error", {
                bubbles: !0,
                cancelable: !0,
                message:
                  typeof T == "object" && T !== null && typeof T.message == "string"
                    ? String(T.message)
                    : String(T),
                error: T,
              });
              if (!window.dispatchEvent(j)) return;
            } else if (typeof process == "object" && typeof process.emit == "function") {
              process.emit("uncaughtException", T);
              return;
            }
            console.error(T);
          },
    St = {
      map: G,
      forEach: function (T, j, Q) {
        G(
          T,
          function () {
            j.apply(this, arguments);
          },
          Q,
        );
      },
      count: function (T) {
        var j = 0;
        return (
          G(T, function () {
            j++;
          }),
          j
        );
      },
      toArray: function (T) {
        return (
          G(T, function (j) {
            return j;
          }) || []
        );
      },
      only: function (T) {
        if (!P(T))
          throw Error("React.Children.only expected to receive a single React element child.");
        return T;
      },
    };
  return (
    (it.Activity = g),
    (it.Children = St),
    (it.Component = D),
    (it.Fragment = c),
    (it.Profiler = f),
    (it.PureComponent = X),
    (it.StrictMode = o),
    (it.Suspense = y),
    (it.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = w),
    (it.__COMPILER_RUNTIME = {
      __proto__: null,
      c: function (T) {
        return w.H.useMemoCache(T);
      },
    }),
    (it.cache = function (T) {
      return function () {
        return T.apply(null, arguments);
      };
    }),
    (it.cacheSignal = function () {
      return null;
    }),
    (it.cloneElement = function (T, j, Q) {
      if (T == null) throw Error("The argument must be a React element, but you passed " + T + ".");
      var Z = L({}, T.props),
        ut = T.key;
      if (j != null)
        for (ot in (j.key !== void 0 && (ut = "" + j.key), j))
          !J.call(j, ot) ||
            ot === "key" ||
            ot === "__self" ||
            ot === "__source" ||
            (ot === "ref" && j.ref === void 0) ||
            (Z[ot] = j[ot]);
      var ot = arguments.length - 2;
      if (ot === 1) Z.children = Q;
      else if (1 < ot) {
        for (var mt = Array(ot), wt = 0; wt < ot; wt++) mt[wt] = arguments[wt + 2];
        Z.children = mt;
      }
      return K(T.type, ut, Z);
    }),
    (it.createContext = function (T) {
      return (
        (T = {
          $$typeof: v,
          _currentValue: T,
          _currentValue2: T,
          _threadCount: 0,
          Provider: null,
          Consumer: null,
        }),
        (T.Provider = T),
        (T.Consumer = { $$typeof: d, _context: T }),
        T
      );
    }),
    (it.createElement = function (T, j, Q) {
      var Z,
        ut = {},
        ot = null;
      if (j != null)
        for (Z in (j.key !== void 0 && (ot = "" + j.key), j))
          J.call(j, Z) && Z !== "key" && Z !== "__self" && Z !== "__source" && (ut[Z] = j[Z]);
      var mt = arguments.length - 2;
      if (mt === 1) ut.children = Q;
      else if (1 < mt) {
        for (var wt = Array(mt), Dt = 0; Dt < mt; Dt++) wt[Dt] = arguments[Dt + 2];
        ut.children = wt;
      }
      if (T && T.defaultProps)
        for (Z in ((mt = T.defaultProps), mt)) ut[Z] === void 0 && (ut[Z] = mt[Z]);
      return K(T, ot, ut);
    }),
    (it.createRef = function () {
      return { current: null };
    }),
    (it.forwardRef = function (T) {
      return { $$typeof: p, render: T };
    }),
    (it.isValidElement = P),
    (it.lazy = function (T) {
      return { $$typeof: S, _payload: { _status: -1, _result: T }, _init: et };
    }),
    (it.memo = function (T, j) {
      return { $$typeof: m, type: T, compare: j === void 0 ? null : j };
    }),
    (it.startTransition = function (T) {
      var j = w.T,
        Q = {};
      w.T = Q;
      try {
        var Z = T(),
          ut = w.S;
        (ut !== null && ut(Q, Z),
          typeof Z == "object" && Z !== null && typeof Z.then == "function" && Z.then(W, Mt));
      } catch (ot) {
        Mt(ot);
      } finally {
        (j !== null && Q.types !== null && (j.types = Q.types), (w.T = j));
      }
    }),
    (it.unstable_useCacheRefresh = function () {
      return w.H.useCacheRefresh();
    }),
    (it.use = function (T) {
      return w.H.use(T);
    }),
    (it.useActionState = function (T, j, Q) {
      return w.H.useActionState(T, j, Q);
    }),
    (it.useCallback = function (T, j) {
      return w.H.useCallback(T, j);
    }),
    (it.useContext = function (T) {
      return w.H.useContext(T);
    }),
    (it.useDebugValue = function () {}),
    (it.useDeferredValue = function (T, j) {
      return w.H.useDeferredValue(T, j);
    }),
    (it.useEffect = function (T, j) {
      return w.H.useEffect(T, j);
    }),
    (it.useEffectEvent = function (T) {
      return w.H.useEffectEvent(T);
    }),
    (it.useId = function () {
      return w.H.useId();
    }),
    (it.useImperativeHandle = function (T, j, Q) {
      return w.H.useImperativeHandle(T, j, Q);
    }),
    (it.useInsertionEffect = function (T, j) {
      return w.H.useInsertionEffect(T, j);
    }),
    (it.useLayoutEffect = function (T, j) {
      return w.H.useLayoutEffect(T, j);
    }),
    (it.useMemo = function (T, j) {
      return w.H.useMemo(T, j);
    }),
    (it.useOptimistic = function (T, j) {
      return w.H.useOptimistic(T, j);
    }),
    (it.useReducer = function (T, j, Q) {
      return w.H.useReducer(T, j, Q);
    }),
    (it.useRef = function (T) {
      return w.H.useRef(T);
    }),
    (it.useState = function (T) {
      return w.H.useState(T);
    }),
    (it.useSyncExternalStore = function (T, j, Q) {
      return w.H.useSyncExternalStore(T, j, Q);
    }),
    (it.useTransition = function () {
      return w.H.useTransition();
    }),
    (it.version = "19.2.4"),
    it
  );
}
var Qh;
function hu() {
  return (Qh || ((Qh = 1), (fo.exports = p0())), fo.exports);
}
var nt = hu();
const su = _m(nt);
var ro = { exports: {} },
  lu = {},
  ho = { exports: {} },
  mo = {};
var Vh;
function g0() {
  return (
    Vh ||
      ((Vh = 1),
      (function (u) {
        function s(U, G) {
          var et = U.length;
          U.push(G);
          t: for (; 0 < et; ) {
            var Mt = (et - 1) >>> 1,
              St = U[Mt];
            if (0 < f(St, G)) ((U[Mt] = G), (U[et] = St), (et = Mt));
            else break t;
          }
        }
        function c(U) {
          return U.length === 0 ? null : U[0];
        }
        function o(U) {
          if (U.length === 0) return null;
          var G = U[0],
            et = U.pop();
          if (et !== G) {
            U[0] = et;
            t: for (var Mt = 0, St = U.length, T = St >>> 1; Mt < T; ) {
              var j = 2 * (Mt + 1) - 1,
                Q = U[j],
                Z = j + 1,
                ut = U[Z];
              if (0 > f(Q, et))
                Z < St && 0 > f(ut, Q)
                  ? ((U[Mt] = ut), (U[Z] = et), (Mt = Z))
                  : ((U[Mt] = Q), (U[j] = et), (Mt = j));
              else if (Z < St && 0 > f(ut, et)) ((U[Mt] = ut), (U[Z] = et), (Mt = Z));
              else break t;
            }
          }
          return G;
        }
        function f(U, G) {
          var et = U.sortIndex - G.sortIndex;
          return et !== 0 ? et : U.id - G.id;
        }
        if (
          ((u.unstable_now = void 0),
          typeof performance == "object" && typeof performance.now == "function")
        ) {
          var d = performance;
          u.unstable_now = function () {
            return d.now();
          };
        } else {
          var v = Date,
            p = v.now();
          u.unstable_now = function () {
            return v.now() - p;
          };
        }
        var y = [],
          m = [],
          S = 1,
          g = null,
          b = 3,
          M = !1,
          A = !1,
          L = !1,
          H = !1,
          D = typeof setTimeout == "function" ? setTimeout : null,
          Y = typeof clearTimeout == "function" ? clearTimeout : null,
          X = typeof setImmediate < "u" ? setImmediate : null;
        function V(U) {
          for (var G = c(m); G !== null; ) {
            if (G.callback === null) o(m);
            else if (G.startTime <= U) (o(m), (G.sortIndex = G.expirationTime), s(y, G));
            else break;
            G = c(m);
          }
        }
        function k(U) {
          if (((L = !1), V(U), !A))
            if (c(y) !== null) ((A = !0), W || ((W = !0), ft()));
            else {
              var G = c(m);
              G !== null && At(k, G.startTime - U);
            }
        }
        var W = !1,
          w = -1,
          J = 5,
          K = -1;
        function lt() {
          return H ? !0 : !(u.unstable_now() - K < J);
        }
        function P() {
          if (((H = !1), W)) {
            var U = u.unstable_now();
            K = U;
            var G = !0;
            try {
              t: {
                ((A = !1), L && ((L = !1), Y(w), (w = -1)), (M = !0));
                var et = b;
                try {
                  e: {
                    for (V(U), g = c(y); g !== null && !(g.expirationTime > U && lt()); ) {
                      var Mt = g.callback;
                      if (typeof Mt == "function") {
                        ((g.callback = null), (b = g.priorityLevel));
                        var St = Mt(g.expirationTime <= U);
                        if (((U = u.unstable_now()), typeof St == "function")) {
                          ((g.callback = St), V(U), (G = !0));
                          break e;
                        }
                        (g === c(y) && o(y), V(U));
                      } else o(y);
                      g = c(y);
                    }
                    if (g !== null) G = !0;
                    else {
                      var T = c(m);
                      (T !== null && At(k, T.startTime - U), (G = !1));
                    }
                  }
                  break t;
                } finally {
                  ((g = null), (b = et), (M = !1));
                }
                G = void 0;
              }
            } finally {
              G ? ft() : (W = !1);
            }
          }
        }
        var ft;
        if (typeof X == "function")
          ft = function () {
            X(P);
          };
        else if (typeof MessageChannel < "u") {
          var pt = new MessageChannel(),
            Ht = pt.port2;
          ((pt.port1.onmessage = P),
            (ft = function () {
              Ht.postMessage(null);
            }));
        } else
          ft = function () {
            D(P, 0);
          };
        function At(U, G) {
          w = D(function () {
            U(u.unstable_now());
          }, G);
        }
        ((u.unstable_IdlePriority = 5),
          (u.unstable_ImmediatePriority = 1),
          (u.unstable_LowPriority = 4),
          (u.unstable_NormalPriority = 3),
          (u.unstable_Profiling = null),
          (u.unstable_UserBlockingPriority = 2),
          (u.unstable_cancelCallback = function (U) {
            U.callback = null;
          }),
          (u.unstable_forceFrameRate = function (U) {
            0 > U || 125 < U
              ? console.error(
                  "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported",
                )
              : (J = 0 < U ? Math.floor(1e3 / U) : 5);
          }),
          (u.unstable_getCurrentPriorityLevel = function () {
            return b;
          }),
          (u.unstable_next = function (U) {
            switch (b) {
              case 1:
              case 2:
              case 3:
                var G = 3;
                break;
              default:
                G = b;
            }
            var et = b;
            b = G;
            try {
              return U();
            } finally {
              b = et;
            }
          }),
          (u.unstable_requestPaint = function () {
            H = !0;
          }),
          (u.unstable_runWithPriority = function (U, G) {
            switch (U) {
              case 1:
              case 2:
              case 3:
              case 4:
              case 5:
                break;
              default:
                U = 3;
            }
            var et = b;
            b = U;
            try {
              return G();
            } finally {
              b = et;
            }
          }),
          (u.unstable_scheduleCallback = function (U, G, et) {
            var Mt = u.unstable_now();
            switch (
              (typeof et == "object" && et !== null
                ? ((et = et.delay), (et = typeof et == "number" && 0 < et ? Mt + et : Mt))
                : (et = Mt),
              U)
            ) {
              case 1:
                var St = -1;
                break;
              case 2:
                St = 250;
                break;
              case 5:
                St = 1073741823;
                break;
              case 4:
                St = 1e4;
                break;
              default:
                St = 5e3;
            }
            return (
              (St = et + St),
              (U = {
                id: S++,
                callback: G,
                priorityLevel: U,
                startTime: et,
                expirationTime: St,
                sortIndex: -1,
              }),
              et > Mt
                ? ((U.sortIndex = et),
                  s(m, U),
                  c(y) === null && U === c(m) && (L ? (Y(w), (w = -1)) : (L = !0), At(k, et - Mt)))
                : ((U.sortIndex = St), s(y, U), A || M || ((A = !0), W || ((W = !0), ft()))),
              U
            );
          }),
          (u.unstable_shouldYield = lt),
          (u.unstable_wrapCallback = function (U) {
            var G = b;
            return function () {
              var et = b;
              b = G;
              try {
                return U.apply(this, arguments);
              } finally {
                b = et;
              }
            };
          }));
      })(mo)),
    mo
  );
}
var Zh;
function S0() {
  return (Zh || ((Zh = 1), (ho.exports = g0())), ho.exports);
}
var vo = { exports: {} },
  ee = {};
var Kh;
function b0() {
  if (Kh) return ee;
  Kh = 1;
  var u = hu();
  function s(y) {
    var m = "https://react.dev/errors/" + y;
    if (1 < arguments.length) {
      m += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var S = 2; S < arguments.length; S++) m += "&args[]=" + encodeURIComponent(arguments[S]);
    }
    return (
      "Minified React error #" +
      y +
      "; visit " +
      m +
      " for the full message or use the non-minified dev environment for full errors and additional helpful warnings."
    );
  }
  function c() {}
  var o = {
      d: {
        f: c,
        r: function () {
          throw Error(s(522));
        },
        D: c,
        C: c,
        L: c,
        m: c,
        X: c,
        S: c,
        M: c,
      },
      p: 0,
      findDOMNode: null,
    },
    f = Symbol.for("react.portal");
  function d(y, m, S) {
    var g = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: f,
      key: g == null ? null : "" + g,
      children: y,
      containerInfo: m,
      implementation: S,
    };
  }
  var v = u.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function p(y, m) {
    if (y === "font") return "";
    if (typeof m == "string") return m === "use-credentials" ? m : "";
  }
  return (
    (ee.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = o),
    (ee.createPortal = function (y, m) {
      var S = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
      if (!m || (m.nodeType !== 1 && m.nodeType !== 9 && m.nodeType !== 11)) throw Error(s(299));
      return d(y, m, null, S);
    }),
    (ee.flushSync = function (y) {
      var m = v.T,
        S = o.p;
      try {
        if (((v.T = null), (o.p = 2), y)) return y();
      } finally {
        ((v.T = m), (o.p = S), o.d.f());
      }
    }),
    (ee.preconnect = function (y, m) {
      typeof y == "string" &&
        (m
          ? ((m = m.crossOrigin),
            (m = typeof m == "string" ? (m === "use-credentials" ? m : "") : void 0))
          : (m = null),
        o.d.C(y, m));
    }),
    (ee.prefetchDNS = function (y) {
      typeof y == "string" && o.d.D(y);
    }),
    (ee.preinit = function (y, m) {
      if (typeof y == "string" && m && typeof m.as == "string") {
        var S = m.as,
          g = p(S, m.crossOrigin),
          b = typeof m.integrity == "string" ? m.integrity : void 0,
          M = typeof m.fetchPriority == "string" ? m.fetchPriority : void 0;
        S === "style"
          ? o.d.S(y, typeof m.precedence == "string" ? m.precedence : void 0, {
              crossOrigin: g,
              integrity: b,
              fetchPriority: M,
            })
          : S === "script" &&
            o.d.X(y, {
              crossOrigin: g,
              integrity: b,
              fetchPriority: M,
              nonce: typeof m.nonce == "string" ? m.nonce : void 0,
            });
      }
    }),
    (ee.preinitModule = function (y, m) {
      if (typeof y == "string")
        if (typeof m == "object" && m !== null) {
          if (m.as == null || m.as === "script") {
            var S = p(m.as, m.crossOrigin);
            o.d.M(y, {
              crossOrigin: S,
              integrity: typeof m.integrity == "string" ? m.integrity : void 0,
              nonce: typeof m.nonce == "string" ? m.nonce : void 0,
            });
          }
        } else m == null && o.d.M(y);
    }),
    (ee.preload = function (y, m) {
      if (typeof y == "string" && typeof m == "object" && m !== null && typeof m.as == "string") {
        var S = m.as,
          g = p(S, m.crossOrigin);
        o.d.L(y, S, {
          crossOrigin: g,
          integrity: typeof m.integrity == "string" ? m.integrity : void 0,
          nonce: typeof m.nonce == "string" ? m.nonce : void 0,
          type: typeof m.type == "string" ? m.type : void 0,
          fetchPriority: typeof m.fetchPriority == "string" ? m.fetchPriority : void 0,
          referrerPolicy: typeof m.referrerPolicy == "string" ? m.referrerPolicy : void 0,
          imageSrcSet: typeof m.imageSrcSet == "string" ? m.imageSrcSet : void 0,
          imageSizes: typeof m.imageSizes == "string" ? m.imageSizes : void 0,
          media: typeof m.media == "string" ? m.media : void 0,
        });
      }
    }),
    (ee.preloadModule = function (y, m) {
      if (typeof y == "string")
        if (m) {
          var S = p(m.as, m.crossOrigin);
          o.d.m(y, {
            as: typeof m.as == "string" && m.as !== "script" ? m.as : void 0,
            crossOrigin: S,
            integrity: typeof m.integrity == "string" ? m.integrity : void 0,
          });
        } else o.d.m(y);
    }),
    (ee.requestFormReset = function (y) {
      o.d.r(y);
    }),
    (ee.unstable_batchedUpdates = function (y, m) {
      return y(m);
    }),
    (ee.useFormState = function (y, m, S) {
      return v.H.useFormState(y, m, S);
    }),
    (ee.useFormStatus = function () {
      return v.H.useHostTransitionStatus();
    }),
    (ee.version = "19.2.4"),
    ee
  );
}
var Jh;
function Mm() {
  if (Jh) return vo.exports;
  Jh = 1;
  function u() {
    if (
      !(
        typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" ||
        typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"
      )
    )
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(u);
      } catch (s) {
        console.error(s);
      }
  }
  return (u(), (vo.exports = b0()), vo.exports);
}
var kh;
function _0() {
  if (kh) return lu;
  kh = 1;
  var u = S0(),
    s = hu(),
    c = Mm();
  function o(t) {
    var e = "https://react.dev/errors/" + t;
    if (1 < arguments.length) {
      e += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var a = 2; a < arguments.length; a++) e += "&args[]=" + encodeURIComponent(arguments[a]);
    }
    return (
      "Minified React error #" +
      t +
      "; visit " +
      e +
      " for the full message or use the non-minified dev environment for full errors and additional helpful warnings."
    );
  }
  function f(t) {
    return !(!t || (t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11));
  }
  function d(t) {
    var e = t,
      a = t;
    if (t.alternate) for (; e.return; ) e = e.return;
    else {
      t = e;
      do ((e = t), (e.flags & 4098) !== 0 && (a = e.return), (t = e.return));
      while (t);
    }
    return e.tag === 3 ? a : null;
  }
  function v(t) {
    if (t.tag === 13) {
      var e = t.memoizedState;
      if ((e === null && ((t = t.alternate), t !== null && (e = t.memoizedState)), e !== null))
        return e.dehydrated;
    }
    return null;
  }
  function p(t) {
    if (t.tag === 31) {
      var e = t.memoizedState;
      if ((e === null && ((t = t.alternate), t !== null && (e = t.memoizedState)), e !== null))
        return e.dehydrated;
    }
    return null;
  }
  function y(t) {
    if (d(t) !== t) throw Error(o(188));
  }
  function m(t) {
    var e = t.alternate;
    if (!e) {
      if (((e = d(t)), e === null)) throw Error(o(188));
      return e !== t ? null : t;
    }
    for (var a = t, l = e; ; ) {
      var n = a.return;
      if (n === null) break;
      var i = n.alternate;
      if (i === null) {
        if (((l = n.return), l !== null)) {
          a = l;
          continue;
        }
        break;
      }
      if (n.child === i.child) {
        for (i = n.child; i; ) {
          if (i === a) return (y(n), t);
          if (i === l) return (y(n), e);
          i = i.sibling;
        }
        throw Error(o(188));
      }
      if (a.return !== l.return) ((a = n), (l = i));
      else {
        for (var r = !1, h = n.child; h; ) {
          if (h === a) {
            ((r = !0), (a = n), (l = i));
            break;
          }
          if (h === l) {
            ((r = !0), (l = n), (a = i));
            break;
          }
          h = h.sibling;
        }
        if (!r) {
          for (h = i.child; h; ) {
            if (h === a) {
              ((r = !0), (a = i), (l = n));
              break;
            }
            if (h === l) {
              ((r = !0), (l = i), (a = n));
              break;
            }
            h = h.sibling;
          }
          if (!r) throw Error(o(189));
        }
      }
      if (a.alternate !== l) throw Error(o(190));
    }
    if (a.tag !== 3) throw Error(o(188));
    return a.stateNode.current === a ? t : e;
  }
  function S(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t;
    for (t = t.child; t !== null; ) {
      if (((e = S(t)), e !== null)) return e;
      t = t.sibling;
    }
    return null;
  }
  var g = Object.assign,
    b = Symbol.for("react.element"),
    M = Symbol.for("react.transitional.element"),
    A = Symbol.for("react.portal"),
    L = Symbol.for("react.fragment"),
    H = Symbol.for("react.strict_mode"),
    D = Symbol.for("react.profiler"),
    Y = Symbol.for("react.consumer"),
    X = Symbol.for("react.context"),
    V = Symbol.for("react.forward_ref"),
    k = Symbol.for("react.suspense"),
    W = Symbol.for("react.suspense_list"),
    w = Symbol.for("react.memo"),
    J = Symbol.for("react.lazy"),
    K = Symbol.for("react.activity"),
    lt = Symbol.for("react.memo_cache_sentinel"),
    P = Symbol.iterator;
  function ft(t) {
    return t === null || typeof t != "object"
      ? null
      : ((t = (P && t[P]) || t["@@iterator"]), typeof t == "function" ? t : null);
  }
  var pt = Symbol.for("react.client.reference");
  function Ht(t) {
    if (t == null) return null;
    if (typeof t == "function") return t.$$typeof === pt ? null : t.displayName || t.name || null;
    if (typeof t == "string") return t;
    switch (t) {
      case L:
        return "Fragment";
      case D:
        return "Profiler";
      case H:
        return "StrictMode";
      case k:
        return "Suspense";
      case W:
        return "SuspenseList";
      case K:
        return "Activity";
    }
    if (typeof t == "object")
      switch (t.$$typeof) {
        case A:
          return "Portal";
        case X:
          return t.displayName || "Context";
        case Y:
          return (t._context.displayName || "Context") + ".Consumer";
        case V:
          var e = t.render;
          return (
            (t = t.displayName),
            t ||
              ((t = e.displayName || e.name || ""),
              (t = t !== "" ? "ForwardRef(" + t + ")" : "ForwardRef")),
            t
          );
        case w:
          return ((e = t.displayName || null), e !== null ? e : Ht(t.type) || "Memo");
        case J:
          ((e = t._payload), (t = t._init));
          try {
            return Ht(t(e));
          } catch {}
      }
    return null;
  }
  var At = Array.isArray,
    U = s.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    G = c.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    et = { pending: !1, data: null, method: null, action: null },
    Mt = [],
    St = -1;
  function T(t) {
    return { current: t };
  }
  function j(t) {
    0 > St || ((t.current = Mt[St]), (Mt[St] = null), St--);
  }
  function Q(t, e) {
    (St++, (Mt[St] = t.current), (t.current = e));
  }
  var Z = T(null),
    ut = T(null),
    ot = T(null),
    mt = T(null);
  function wt(t, e) {
    switch ((Q(ot, e), Q(ut, t), Q(Z, null), e.nodeType)) {
      case 9:
      case 11:
        t = (t = e.documentElement) && (t = t.namespaceURI) ? oh(t) : 0;
        break;
      default:
        if (((t = e.tagName), (e = e.namespaceURI))) ((e = oh(e)), (t = fh(e, t)));
        else
          switch (t) {
            case "svg":
              t = 1;
              break;
            case "math":
              t = 2;
              break;
            default:
              t = 0;
          }
    }
    (j(Z), Q(Z, t));
  }
  function Dt() {
    (j(Z), j(ut), j(ot));
  }
  function je(t) {
    t.memoizedState !== null && Q(mt, t);
    var e = Z.current,
      a = fh(e, t.type);
    e !== a && (Q(ut, t), Q(Z, a));
  }
  function Ve(t) {
    (ut.current === t && (j(Z), j(ut)), mt.current === t && (j(mt), ($n._currentValue = et)));
  }
  var ml, sn;
  function Ze(t) {
    if (ml === void 0)
      try {
        throw Error();
      } catch (a) {
        var e = a.stack.trim().match(/\n( *(at )?)/);
        ((ml = (e && e[1]) || ""),
          (sn =
            -1 <
            a.stack.indexOf(`
    at`)
              ? " (<anonymous>)"
              : -1 < a.stack.indexOf("@")
                ? "@unknown:0:0"
                : ""));
      }
    return (
      `
` +
      ml +
      t +
      sn
    );
  }
  var vl = !1;
  function yl(t, e) {
    if (!t || vl) return "";
    vl = !0;
    var a = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var l = {
        DetermineComponentFrameRoot: function () {
          try {
            if (e) {
              var q = function () {
                throw Error();
              };
              if (
                (Object.defineProperty(q.prototype, "props", {
                  set: function () {
                    throw Error();
                  },
                }),
                typeof Reflect == "object" && Reflect.construct)
              ) {
                try {
                  Reflect.construct(q, []);
                } catch (C) {
                  var x = C;
                }
                Reflect.construct(t, [], q);
              } else {
                try {
                  q.call();
                } catch (C) {
                  x = C;
                }
                t.call(q.prototype);
              }
            } else {
              try {
                throw Error();
              } catch (C) {
                x = C;
              }
              (q = t()) && typeof q.catch == "function" && q.catch(function () {});
            }
          } catch (C) {
            if (C && x && typeof C.stack == "string") return [C.stack, x.stack];
          }
          return [null, null];
        },
      };
      l.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var n = Object.getOwnPropertyDescriptor(l.DetermineComponentFrameRoot, "name");
      n &&
        n.configurable &&
        Object.defineProperty(l.DetermineComponentFrameRoot, "name", {
          value: "DetermineComponentFrameRoot",
        });
      var i = l.DetermineComponentFrameRoot(),
        r = i[0],
        h = i[1];
      if (r && h) {
        var _ = r.split(`
`),
          O = h.split(`
`);
        for (n = l = 0; l < _.length && !_[l].includes("DetermineComponentFrameRoot"); ) l++;
        for (; n < O.length && !O[n].includes("DetermineComponentFrameRoot"); ) n++;
        if (l === _.length || n === O.length)
          for (l = _.length - 1, n = O.length - 1; 1 <= l && 0 <= n && _[l] !== O[n]; ) n--;
        for (; 1 <= l && 0 <= n; l--, n--)
          if (_[l] !== O[n]) {
            if (l !== 1 || n !== 1)
              do
                if ((l--, n--, 0 > n || _[l] !== O[n])) {
                  var B =
                    `
` + _[l].replace(" at new ", " at ");
                  return (
                    t.displayName &&
                      B.includes("<anonymous>") &&
                      (B = B.replace("<anonymous>", t.displayName)),
                    B
                  );
                }
              while (1 <= l && 0 <= n);
            break;
          }
      }
    } finally {
      ((vl = !1), (Error.prepareStackTrace = a));
    }
    return (a = t ? t.displayName || t.name : "") ? Ze(a) : "";
  }
  function ra(t, e) {
    switch (t.tag) {
      case 26:
      case 27:
      case 5:
        return Ze(t.type);
      case 16:
        return Ze("Lazy");
      case 13:
        return t.child !== e && e !== null ? Ze("Suspense Fallback") : Ze("Suspense");
      case 19:
        return Ze("SuspenseList");
      case 0:
      case 15:
        return yl(t.type, !1);
      case 11:
        return yl(t.type.render, !1);
      case 1:
        return yl(t.type, !0);
      case 31:
        return Ze("Activity");
      default:
        return "";
    }
  }
  function pl(t) {
    try {
      var e = "",
        a = null;
      do ((e += ra(t, a)), (a = t), (t = t.return));
      while (t);
      return e;
    } catch (l) {
      return (
        `
Error generating stack: ` +
        l.message +
        `
` +
        l.stack
      );
    }
  }
  var Ue = Object.prototype.hasOwnProperty,
    on = u.unstable_scheduleCallback,
    gl = u.unstable_cancelCallback,
    Fi = u.unstable_shouldYield,
    mu = u.unstable_requestPaint,
    rt = u.unstable_now,
    te = u.unstable_getCurrentPriorityLevel,
    qe = u.unstable_ImmediatePriority,
    vu = u.unstable_UserBlockingPriority,
    yu = u.unstable_NormalPriority,
    Fm = u.unstable_LowPriority,
    Xo = u.unstable_IdlePriority,
    Pm = u.log,
    $m = u.unstable_setDisableYieldValue,
    fn = null,
    de = null;
  function da(t) {
    if ((typeof Pm == "function" && $m(t), de && typeof de.setStrictMode == "function"))
      try {
        de.setStrictMode(fn, t);
      } catch {}
  }
  var he = Math.clz32 ? Math.clz32 : ev,
    Im = Math.log,
    tv = Math.LN2;
  function ev(t) {
    return ((t >>>= 0), t === 0 ? 32 : (31 - ((Im(t) / tv) | 0)) | 0);
  }
  var pu = 256,
    gu = 262144,
    Su = 4194304;
  function Xa(t) {
    var e = t & 42;
    if (e !== 0) return e;
    switch (t & -t) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
        return 64;
      case 128:
        return 128;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
        return t & 261888;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return t & 62914560;
      case 67108864:
        return 67108864;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 0;
      default:
        return t;
    }
  }
  function bu(t, e, a) {
    var l = t.pendingLanes;
    if (l === 0) return 0;
    var n = 0,
      i = t.suspendedLanes,
      r = t.pingedLanes;
    t = t.warmLanes;
    var h = l & 134217727;
    return (
      h !== 0
        ? ((l = h & ~i),
          l !== 0
            ? (n = Xa(l))
            : ((r &= h), r !== 0 ? (n = Xa(r)) : a || ((a = h & ~t), a !== 0 && (n = Xa(a)))))
        : ((h = l & ~i),
          h !== 0
            ? (n = Xa(h))
            : r !== 0
              ? (n = Xa(r))
              : a || ((a = l & ~t), a !== 0 && (n = Xa(a)))),
      n === 0
        ? 0
        : e !== 0 &&
            e !== n &&
            (e & i) === 0 &&
            ((i = n & -n), (a = e & -e), i >= a || (i === 32 && (a & 4194048) !== 0))
          ? e
          : n
    );
  }
  function rn(t, e) {
    return (t.pendingLanes & ~(t.suspendedLanes & ~t.pingedLanes) & e) === 0;
  }
  function av(t, e) {
    switch (t) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return e + 250;
      case 16:
      case 32:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return -1;
      case 67108864:
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function Qo() {
    var t = Su;
    return ((Su <<= 1), (Su & 62914560) === 0 && (Su = 4194304), t);
  }
  function Pi(t) {
    for (var e = [], a = 0; 31 > a; a++) e.push(t);
    return e;
  }
  function dn(t, e) {
    ((t.pendingLanes |= e),
      e !== 268435456 && ((t.suspendedLanes = 0), (t.pingedLanes = 0), (t.warmLanes = 0)));
  }
  function lv(t, e, a, l, n, i) {
    var r = t.pendingLanes;
    ((t.pendingLanes = a),
      (t.suspendedLanes = 0),
      (t.pingedLanes = 0),
      (t.warmLanes = 0),
      (t.expiredLanes &= a),
      (t.entangledLanes &= a),
      (t.errorRecoveryDisabledLanes &= a),
      (t.shellSuspendCounter = 0));
    var h = t.entanglements,
      _ = t.expirationTimes,
      O = t.hiddenUpdates;
    for (a = r & ~a; 0 < a; ) {
      var B = 31 - he(a),
        q = 1 << B;
      ((h[B] = 0), (_[B] = -1));
      var x = O[B];
      if (x !== null)
        for (O[B] = null, B = 0; B < x.length; B++) {
          var C = x[B];
          C !== null && (C.lane &= -536870913);
        }
      a &= ~q;
    }
    (l !== 0 && Vo(t, l, 0),
      i !== 0 && n === 0 && t.tag !== 0 && (t.suspendedLanes |= i & ~(r & ~e)));
  }
  function Vo(t, e, a) {
    ((t.pendingLanes |= e), (t.suspendedLanes &= ~e));
    var l = 31 - he(e);
    ((t.entangledLanes |= e),
      (t.entanglements[l] = t.entanglements[l] | 1073741824 | (a & 261930)));
  }
  function Zo(t, e) {
    var a = (t.entangledLanes |= e);
    for (t = t.entanglements; a; ) {
      var l = 31 - he(a),
        n = 1 << l;
      ((n & e) | (t[l] & e) && (t[l] |= e), (a &= ~n));
    }
  }
  function Ko(t, e) {
    var a = e & -e;
    return ((a = (a & 42) !== 0 ? 1 : $i(a)), (a & (t.suspendedLanes | e)) !== 0 ? 0 : a);
  }
  function $i(t) {
    switch (t) {
      case 2:
        t = 1;
        break;
      case 8:
        t = 4;
        break;
      case 32:
        t = 16;
        break;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        t = 128;
        break;
      case 268435456:
        t = 134217728;
        break;
      default:
        t = 0;
    }
    return t;
  }
  function Ii(t) {
    return ((t &= -t), 2 < t ? (8 < t ? ((t & 134217727) !== 0 ? 32 : 268435456) : 8) : 2);
  }
  function Jo() {
    var t = G.p;
    return t !== 0 ? t : ((t = window.event), t === void 0 ? 32 : Uh(t.type));
  }
  function ko(t, e) {
    var a = G.p;
    try {
      return ((G.p = t), e());
    } finally {
      G.p = a;
    }
  }
  var ha = Math.random().toString(36).slice(2),
    Wt = "__reactFiber$" + ha,
    ne = "__reactProps$" + ha,
    Sl = "__reactContainer$" + ha,
    tc = "__reactEvents$" + ha,
    nv = "__reactListeners$" + ha,
    uv = "__reactHandles$" + ha,
    Wo = "__reactResources$" + ha,
    hn = "__reactMarker$" + ha;
  function ec(t) {
    (delete t[Wt], delete t[ne], delete t[tc], delete t[nv], delete t[uv]);
  }
  function bl(t) {
    var e = t[Wt];
    if (e) return e;
    for (var a = t.parentNode; a; ) {
      if ((e = a[Sl] || a[Wt])) {
        if (((a = e.alternate), e.child !== null || (a !== null && a.child !== null)))
          for (t = ph(t); t !== null; ) {
            if ((a = t[Wt])) return a;
            t = ph(t);
          }
        return e;
      }
      ((t = a), (a = t.parentNode));
    }
    return null;
  }
  function _l(t) {
    if ((t = t[Wt] || t[Sl])) {
      var e = t.tag;
      if (e === 5 || e === 6 || e === 13 || e === 31 || e === 26 || e === 27 || e === 3) return t;
    }
    return null;
  }
  function mn(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t.stateNode;
    throw Error(o(33));
  }
  function Ml(t) {
    var e = t[Wo];
    return (e || (e = t[Wo] = { hoistableStyles: new Map(), hoistableScripts: new Map() }), e);
  }
  function Jt(t) {
    t[hn] = !0;
  }
  var Fo = new Set(),
    Po = {};
  function Qa(t, e) {
    (Tl(t, e), Tl(t + "Capture", e));
  }
  function Tl(t, e) {
    for (Po[t] = e, t = 0; t < e.length; t++) Fo.add(e[t]);
  }
  var iv = RegExp(
      "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$",
    ),
    $o = {},
    Io = {};
  function cv(t) {
    return Ue.call(Io, t)
      ? !0
      : Ue.call($o, t)
        ? !1
        : iv.test(t)
          ? (Io[t] = !0)
          : (($o[t] = !0), !1);
  }
  function _u(t, e, a) {
    if (cv(e))
      if (a === null) t.removeAttribute(e);
      else {
        switch (typeof a) {
          case "undefined":
          case "function":
          case "symbol":
            t.removeAttribute(e);
            return;
          case "boolean":
            var l = e.toLowerCase().slice(0, 5);
            if (l !== "data-" && l !== "aria-") {
              t.removeAttribute(e);
              return;
            }
        }
        t.setAttribute(e, "" + a);
      }
  }
  function Mu(t, e, a) {
    if (a === null) t.removeAttribute(e);
    else {
      switch (typeof a) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          t.removeAttribute(e);
          return;
      }
      t.setAttribute(e, "" + a);
    }
  }
  function Ke(t, e, a, l) {
    if (l === null) t.removeAttribute(a);
    else {
      switch (typeof l) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          t.removeAttribute(a);
          return;
      }
      t.setAttributeNS(e, a, "" + l);
    }
  }
  function Me(t) {
    switch (typeof t) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return t;
      case "object":
        return t;
      default:
        return "";
    }
  }
  function tf(t) {
    var e = t.type;
    return (t = t.nodeName) && t.toLowerCase() === "input" && (e === "checkbox" || e === "radio");
  }
  function sv(t, e, a) {
    var l = Object.getOwnPropertyDescriptor(t.constructor.prototype, e);
    if (
      !t.hasOwnProperty(e) &&
      typeof l < "u" &&
      typeof l.get == "function" &&
      typeof l.set == "function"
    ) {
      var n = l.get,
        i = l.set;
      return (
        Object.defineProperty(t, e, {
          configurable: !0,
          get: function () {
            return n.call(this);
          },
          set: function (r) {
            ((a = "" + r), i.call(this, r));
          },
        }),
        Object.defineProperty(t, e, { enumerable: l.enumerable }),
        {
          getValue: function () {
            return a;
          },
          setValue: function (r) {
            a = "" + r;
          },
          stopTracking: function () {
            ((t._valueTracker = null), delete t[e]);
          },
        }
      );
    }
  }
  function ac(t) {
    if (!t._valueTracker) {
      var e = tf(t) ? "checked" : "value";
      t._valueTracker = sv(t, e, "" + t[e]);
    }
  }
  function ef(t) {
    if (!t) return !1;
    var e = t._valueTracker;
    if (!e) return !0;
    var a = e.getValue(),
      l = "";
    return (
      t && (l = tf(t) ? (t.checked ? "true" : "false") : t.value),
      (t = l),
      t !== a ? (e.setValue(t), !0) : !1
    );
  }
  function Tu(t) {
    if (((t = t || (typeof document < "u" ? document : void 0)), typeof t > "u")) return null;
    try {
      return t.activeElement || t.body;
    } catch {
      return t.body;
    }
  }
  var ov = /[\n"\\]/g;
  function Te(t) {
    return t.replace(ov, function (e) {
      return "\\" + e.charCodeAt(0).toString(16) + " ";
    });
  }
  function lc(t, e, a, l, n, i, r, h) {
    ((t.name = ""),
      r != null && typeof r != "function" && typeof r != "symbol" && typeof r != "boolean"
        ? (t.type = r)
        : t.removeAttribute("type"),
      e != null
        ? r === "number"
          ? ((e === 0 && t.value === "") || t.value != e) && (t.value = "" + Me(e))
          : t.value !== "" + Me(e) && (t.value = "" + Me(e))
        : (r !== "submit" && r !== "reset") || t.removeAttribute("value"),
      e != null
        ? nc(t, r, Me(e))
        : a != null
          ? nc(t, r, Me(a))
          : l != null && t.removeAttribute("value"),
      n == null && i != null && (t.defaultChecked = !!i),
      n != null && (t.checked = n && typeof n != "function" && typeof n != "symbol"),
      h != null && typeof h != "function" && typeof h != "symbol" && typeof h != "boolean"
        ? (t.name = "" + Me(h))
        : t.removeAttribute("name"));
  }
  function af(t, e, a, l, n, i, r, h) {
    if (
      (i != null &&
        typeof i != "function" &&
        typeof i != "symbol" &&
        typeof i != "boolean" &&
        (t.type = i),
      e != null || a != null)
    ) {
      if (!((i !== "submit" && i !== "reset") || e != null)) {
        ac(t);
        return;
      }
      ((a = a != null ? "" + Me(a) : ""),
        (e = e != null ? "" + Me(e) : a),
        h || e === t.value || (t.value = e),
        (t.defaultValue = e));
    }
    ((l = l ?? n),
      (l = typeof l != "function" && typeof l != "symbol" && !!l),
      (t.checked = h ? t.checked : !!l),
      (t.defaultChecked = !!l),
      r != null &&
        typeof r != "function" &&
        typeof r != "symbol" &&
        typeof r != "boolean" &&
        (t.name = r),
      ac(t));
  }
  function nc(t, e, a) {
    (e === "number" && Tu(t.ownerDocument) === t) ||
      t.defaultValue === "" + a ||
      (t.defaultValue = "" + a);
  }
  function Rl(t, e, a, l) {
    if (((t = t.options), e)) {
      e = {};
      for (var n = 0; n < a.length; n++) e["$" + a[n]] = !0;
      for (a = 0; a < t.length; a++)
        ((n = e.hasOwnProperty("$" + t[a].value)),
          t[a].selected !== n && (t[a].selected = n),
          n && l && (t[a].defaultSelected = !0));
    } else {
      for (a = "" + Me(a), e = null, n = 0; n < t.length; n++) {
        if (t[n].value === a) {
          ((t[n].selected = !0), l && (t[n].defaultSelected = !0));
          return;
        }
        e !== null || t[n].disabled || (e = t[n]);
      }
      e !== null && (e.selected = !0);
    }
  }
  function lf(t, e, a) {
    if (e != null && ((e = "" + Me(e)), e !== t.value && (t.value = e), a == null)) {
      t.defaultValue !== e && (t.defaultValue = e);
      return;
    }
    t.defaultValue = a != null ? "" + Me(a) : "";
  }
  function nf(t, e, a, l) {
    if (e == null) {
      if (l != null) {
        if (a != null) throw Error(o(92));
        if (At(l)) {
          if (1 < l.length) throw Error(o(93));
          l = l[0];
        }
        a = l;
      }
      (a == null && (a = ""), (e = a));
    }
    ((a = Me(e)),
      (t.defaultValue = a),
      (l = t.textContent),
      l === a && l !== "" && l !== null && (t.value = l),
      ac(t));
  }
  function El(t, e) {
    if (e) {
      var a = t.firstChild;
      if (a && a === t.lastChild && a.nodeType === 3) {
        a.nodeValue = e;
        return;
      }
    }
    t.textContent = e;
  }
  var fv = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " ",
    ),
  );
  function uf(t, e, a) {
    var l = e.indexOf("--") === 0;
    a == null || typeof a == "boolean" || a === ""
      ? l
        ? t.setProperty(e, "")
        : e === "float"
          ? (t.cssFloat = "")
          : (t[e] = "")
      : l
        ? t.setProperty(e, a)
        : typeof a != "number" || a === 0 || fv.has(e)
          ? e === "float"
            ? (t.cssFloat = a)
            : (t[e] = ("" + a).trim())
          : (t[e] = a + "px");
  }
  function cf(t, e, a) {
    if (e != null && typeof e != "object") throw Error(o(62));
    if (((t = t.style), a != null)) {
      for (var l in a)
        !a.hasOwnProperty(l) ||
          (e != null && e.hasOwnProperty(l)) ||
          (l.indexOf("--") === 0
            ? t.setProperty(l, "")
            : l === "float"
              ? (t.cssFloat = "")
              : (t[l] = ""));
      for (var n in e) ((l = e[n]), e.hasOwnProperty(n) && a[n] !== l && uf(t, n, l));
    } else for (var i in e) e.hasOwnProperty(i) && uf(t, i, e[i]);
  }
  function uc(t) {
    if (t.indexOf("-") === -1) return !1;
    switch (t) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return !1;
      default:
        return !0;
    }
  }
  var rv = new Map([
      ["acceptCharset", "accept-charset"],
      ["htmlFor", "for"],
      ["httpEquiv", "http-equiv"],
      ["crossOrigin", "crossorigin"],
      ["accentHeight", "accent-height"],
      ["alignmentBaseline", "alignment-baseline"],
      ["arabicForm", "arabic-form"],
      ["baselineShift", "baseline-shift"],
      ["capHeight", "cap-height"],
      ["clipPath", "clip-path"],
      ["clipRule", "clip-rule"],
      ["colorInterpolation", "color-interpolation"],
      ["colorInterpolationFilters", "color-interpolation-filters"],
      ["colorProfile", "color-profile"],
      ["colorRendering", "color-rendering"],
      ["dominantBaseline", "dominant-baseline"],
      ["enableBackground", "enable-background"],
      ["fillOpacity", "fill-opacity"],
      ["fillRule", "fill-rule"],
      ["floodColor", "flood-color"],
      ["floodOpacity", "flood-opacity"],
      ["fontFamily", "font-family"],
      ["fontSize", "font-size"],
      ["fontSizeAdjust", "font-size-adjust"],
      ["fontStretch", "font-stretch"],
      ["fontStyle", "font-style"],
      ["fontVariant", "font-variant"],
      ["fontWeight", "font-weight"],
      ["glyphName", "glyph-name"],
      ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
      ["glyphOrientationVertical", "glyph-orientation-vertical"],
      ["horizAdvX", "horiz-adv-x"],
      ["horizOriginX", "horiz-origin-x"],
      ["imageRendering", "image-rendering"],
      ["letterSpacing", "letter-spacing"],
      ["lightingColor", "lighting-color"],
      ["markerEnd", "marker-end"],
      ["markerMid", "marker-mid"],
      ["markerStart", "marker-start"],
      ["overlinePosition", "overline-position"],
      ["overlineThickness", "overline-thickness"],
      ["paintOrder", "paint-order"],
      ["panose-1", "panose-1"],
      ["pointerEvents", "pointer-events"],
      ["renderingIntent", "rendering-intent"],
      ["shapeRendering", "shape-rendering"],
      ["stopColor", "stop-color"],
      ["stopOpacity", "stop-opacity"],
      ["strikethroughPosition", "strikethrough-position"],
      ["strikethroughThickness", "strikethrough-thickness"],
      ["strokeDasharray", "stroke-dasharray"],
      ["strokeDashoffset", "stroke-dashoffset"],
      ["strokeLinecap", "stroke-linecap"],
      ["strokeLinejoin", "stroke-linejoin"],
      ["strokeMiterlimit", "stroke-miterlimit"],
      ["strokeOpacity", "stroke-opacity"],
      ["strokeWidth", "stroke-width"],
      ["textAnchor", "text-anchor"],
      ["textDecoration", "text-decoration"],
      ["textRendering", "text-rendering"],
      ["transformOrigin", "transform-origin"],
      ["underlinePosition", "underline-position"],
      ["underlineThickness", "underline-thickness"],
      ["unicodeBidi", "unicode-bidi"],
      ["unicodeRange", "unicode-range"],
      ["unitsPerEm", "units-per-em"],
      ["vAlphabetic", "v-alphabetic"],
      ["vHanging", "v-hanging"],
      ["vIdeographic", "v-ideographic"],
      ["vMathematical", "v-mathematical"],
      ["vectorEffect", "vector-effect"],
      ["vertAdvY", "vert-adv-y"],
      ["vertOriginX", "vert-origin-x"],
      ["vertOriginY", "vert-origin-y"],
      ["wordSpacing", "word-spacing"],
      ["writingMode", "writing-mode"],
      ["xmlnsXlink", "xmlns:xlink"],
      ["xHeight", "x-height"],
    ]),
    dv =
      /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function Ru(t) {
    return dv.test("" + t)
      ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')"
      : t;
  }
  function Je() {}
  var ic = null;
  function cc(t) {
    return (
      (t = t.target || t.srcElement || window),
      t.correspondingUseElement && (t = t.correspondingUseElement),
      t.nodeType === 3 ? t.parentNode : t
    );
  }
  var Al = null,
    zl = null;
  function sf(t) {
    var e = _l(t);
    if (e && (t = e.stateNode)) {
      var a = t[ne] || null;
      t: switch (((t = e.stateNode), e.type)) {
        case "input":
          if (
            (lc(
              t,
              a.value,
              a.defaultValue,
              a.defaultValue,
              a.checked,
              a.defaultChecked,
              a.type,
              a.name,
            ),
            (e = a.name),
            a.type === "radio" && e != null)
          ) {
            for (a = t; a.parentNode; ) a = a.parentNode;
            for (
              a = a.querySelectorAll('input[name="' + Te("" + e) + '"][type="radio"]'), e = 0;
              e < a.length;
              e++
            ) {
              var l = a[e];
              if (l !== t && l.form === t.form) {
                var n = l[ne] || null;
                if (!n) throw Error(o(90));
                lc(
                  l,
                  n.value,
                  n.defaultValue,
                  n.defaultValue,
                  n.checked,
                  n.defaultChecked,
                  n.type,
                  n.name,
                );
              }
            }
            for (e = 0; e < a.length; e++) ((l = a[e]), l.form === t.form && ef(l));
          }
          break t;
        case "textarea":
          lf(t, a.value, a.defaultValue);
          break t;
        case "select":
          ((e = a.value), e != null && Rl(t, !!a.multiple, e, !1));
      }
    }
  }
  var sc = !1;
  function of(t, e, a) {
    if (sc) return t(e, a);
    sc = !0;
    try {
      var l = t(e);
      return l;
    } finally {
      if (
        ((sc = !1),
        (Al !== null || zl !== null) &&
          (ri(), Al && ((e = Al), (t = zl), (zl = Al = null), sf(e), t)))
      )
        for (e = 0; e < t.length; e++) sf(t[e]);
    }
  }
  function vn(t, e) {
    var a = t.stateNode;
    if (a === null) return null;
    var l = a[ne] || null;
    if (l === null) return null;
    a = l[e];
    t: switch (e) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        ((l = !l.disabled) ||
          ((t = t.type),
          (l = !(t === "button" || t === "input" || t === "select" || t === "textarea"))),
          (t = !l));
        break t;
      default:
        t = !1;
    }
    if (t) return null;
    if (a && typeof a != "function") throw Error(o(231, e, typeof a));
    return a;
  }
  var ke = !(
      typeof window > "u" ||
      typeof window.document > "u" ||
      typeof window.document.createElement > "u"
    ),
    oc = !1;
  if (ke)
    try {
      var yn = {};
      (Object.defineProperty(yn, "passive", {
        get: function () {
          oc = !0;
        },
      }),
        window.addEventListener("test", yn, yn),
        window.removeEventListener("test", yn, yn));
    } catch {
      oc = !1;
    }
  var ma = null,
    fc = null,
    Eu = null;
  function ff() {
    if (Eu) return Eu;
    var t,
      e = fc,
      a = e.length,
      l,
      n = "value" in ma ? ma.value : ma.textContent,
      i = n.length;
    for (t = 0; t < a && e[t] === n[t]; t++);
    var r = a - t;
    for (l = 1; l <= r && e[a - l] === n[i - l]; l++);
    return (Eu = n.slice(t, 1 < l ? 1 - l : void 0));
  }
  function Au(t) {
    var e = t.keyCode;
    return (
      "charCode" in t ? ((t = t.charCode), t === 0 && e === 13 && (t = 13)) : (t = e),
      t === 10 && (t = 13),
      32 <= t || t === 13 ? t : 0
    );
  }
  function zu() {
    return !0;
  }
  function rf() {
    return !1;
  }
  function ue(t) {
    function e(a, l, n, i, r) {
      ((this._reactName = a),
        (this._targetInst = n),
        (this.type = l),
        (this.nativeEvent = i),
        (this.target = r),
        (this.currentTarget = null));
      for (var h in t) t.hasOwnProperty(h) && ((a = t[h]), (this[h] = a ? a(i) : i[h]));
      return (
        (this.isDefaultPrevented = (
          i.defaultPrevented != null ? i.defaultPrevented : i.returnValue === !1
        )
          ? zu
          : rf),
        (this.isPropagationStopped = rf),
        this
      );
    }
    return (
      g(e.prototype, {
        preventDefault: function () {
          this.defaultPrevented = !0;
          var a = this.nativeEvent;
          a &&
            (a.preventDefault
              ? a.preventDefault()
              : typeof a.returnValue != "unknown" && (a.returnValue = !1),
            (this.isDefaultPrevented = zu));
        },
        stopPropagation: function () {
          var a = this.nativeEvent;
          a &&
            (a.stopPropagation
              ? a.stopPropagation()
              : typeof a.cancelBubble != "unknown" && (a.cancelBubble = !0),
            (this.isPropagationStopped = zu));
        },
        persist: function () {},
        isPersistent: zu,
      }),
      e
    );
  }
  var Va = {
      eventPhase: 0,
      bubbles: 0,
      cancelable: 0,
      timeStamp: function (t) {
        return t.timeStamp || Date.now();
      },
      defaultPrevented: 0,
      isTrusted: 0,
    },
    Ou = ue(Va),
    pn = g({}, Va, { view: 0, detail: 0 }),
    hv = ue(pn),
    rc,
    dc,
    gn,
    xu = g({}, pn, {
      screenX: 0,
      screenY: 0,
      clientX: 0,
      clientY: 0,
      pageX: 0,
      pageY: 0,
      ctrlKey: 0,
      shiftKey: 0,
      altKey: 0,
      metaKey: 0,
      getModifierState: mc,
      button: 0,
      buttons: 0,
      relatedTarget: function (t) {
        return t.relatedTarget === void 0
          ? t.fromElement === t.srcElement
            ? t.toElement
            : t.fromElement
          : t.relatedTarget;
      },
      movementX: function (t) {
        return "movementX" in t
          ? t.movementX
          : (t !== gn &&
              (gn && t.type === "mousemove"
                ? ((rc = t.screenX - gn.screenX), (dc = t.screenY - gn.screenY))
                : (dc = rc = 0),
              (gn = t)),
            rc);
      },
      movementY: function (t) {
        return "movementY" in t ? t.movementY : dc;
      },
    }),
    df = ue(xu),
    mv = g({}, xu, { dataTransfer: 0 }),
    vv = ue(mv),
    yv = g({}, pn, { relatedTarget: 0 }),
    hc = ue(yv),
    pv = g({}, Va, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }),
    gv = ue(pv),
    Sv = g({}, Va, {
      clipboardData: function (t) {
        return "clipboardData" in t ? t.clipboardData : window.clipboardData;
      },
    }),
    bv = ue(Sv),
    _v = g({}, Va, { data: 0 }),
    hf = ue(_v),
    Mv = {
      Esc: "Escape",
      Spacebar: " ",
      Left: "ArrowLeft",
      Up: "ArrowUp",
      Right: "ArrowRight",
      Down: "ArrowDown",
      Del: "Delete",
      Win: "OS",
      Menu: "ContextMenu",
      Apps: "ContextMenu",
      Scroll: "ScrollLock",
      MozPrintableKey: "Unidentified",
    },
    Tv = {
      8: "Backspace",
      9: "Tab",
      12: "Clear",
      13: "Enter",
      16: "Shift",
      17: "Control",
      18: "Alt",
      19: "Pause",
      20: "CapsLock",
      27: "Escape",
      32: " ",
      33: "PageUp",
      34: "PageDown",
      35: "End",
      36: "Home",
      37: "ArrowLeft",
      38: "ArrowUp",
      39: "ArrowRight",
      40: "ArrowDown",
      45: "Insert",
      46: "Delete",
      112: "F1",
      113: "F2",
      114: "F3",
      115: "F4",
      116: "F5",
      117: "F6",
      118: "F7",
      119: "F8",
      120: "F9",
      121: "F10",
      122: "F11",
      123: "F12",
      144: "NumLock",
      145: "ScrollLock",
      224: "Meta",
    },
    Rv = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
  function Ev(t) {
    var e = this.nativeEvent;
    return e.getModifierState ? e.getModifierState(t) : (t = Rv[t]) ? !!e[t] : !1;
  }
  function mc() {
    return Ev;
  }
  var Av = g({}, pn, {
      key: function (t) {
        if (t.key) {
          var e = Mv[t.key] || t.key;
          if (e !== "Unidentified") return e;
        }
        return t.type === "keypress"
          ? ((t = Au(t)), t === 13 ? "Enter" : String.fromCharCode(t))
          : t.type === "keydown" || t.type === "keyup"
            ? Tv[t.keyCode] || "Unidentified"
            : "";
      },
      code: 0,
      location: 0,
      ctrlKey: 0,
      shiftKey: 0,
      altKey: 0,
      metaKey: 0,
      repeat: 0,
      locale: 0,
      getModifierState: mc,
      charCode: function (t) {
        return t.type === "keypress" ? Au(t) : 0;
      },
      keyCode: function (t) {
        return t.type === "keydown" || t.type === "keyup" ? t.keyCode : 0;
      },
      which: function (t) {
        return t.type === "keypress"
          ? Au(t)
          : t.type === "keydown" || t.type === "keyup"
            ? t.keyCode
            : 0;
      },
    }),
    zv = ue(Av),
    Ov = g({}, xu, {
      pointerId: 0,
      width: 0,
      height: 0,
      pressure: 0,
      tangentialPressure: 0,
      tiltX: 0,
      tiltY: 0,
      twist: 0,
      pointerType: 0,
      isPrimary: 0,
    }),
    mf = ue(Ov),
    xv = g({}, pn, {
      touches: 0,
      targetTouches: 0,
      changedTouches: 0,
      altKey: 0,
      metaKey: 0,
      ctrlKey: 0,
      shiftKey: 0,
      getModifierState: mc,
    }),
    Cv = ue(xv),
    Dv = g({}, Va, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }),
    Lv = ue(Dv),
    Uv = g({}, xu, {
      deltaX: function (t) {
        return "deltaX" in t ? t.deltaX : "wheelDeltaX" in t ? -t.wheelDeltaX : 0;
      },
      deltaY: function (t) {
        return "deltaY" in t
          ? t.deltaY
          : "wheelDeltaY" in t
            ? -t.wheelDeltaY
            : "wheelDelta" in t
              ? -t.wheelDelta
              : 0;
      },
      deltaZ: 0,
      deltaMode: 0,
    }),
    Bv = ue(Uv),
    Nv = g({}, Va, { newState: 0, oldState: 0 }),
    Hv = ue(Nv),
    jv = [9, 13, 27, 32],
    vc = ke && "CompositionEvent" in window,
    Sn = null;
  ke && "documentMode" in document && (Sn = document.documentMode);
  var qv = ke && "TextEvent" in window && !Sn,
    vf = ke && (!vc || (Sn && 8 < Sn && 11 >= Sn)),
    yf = " ",
    pf = !1;
  function gf(t, e) {
    switch (t) {
      case "keyup":
        return jv.indexOf(e.keyCode) !== -1;
      case "keydown":
        return e.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function Sf(t) {
    return ((t = t.detail), typeof t == "object" && "data" in t ? t.data : null);
  }
  var Ol = !1;
  function wv(t, e) {
    switch (t) {
      case "compositionend":
        return Sf(e);
      case "keypress":
        return e.which !== 32 ? null : ((pf = !0), yf);
      case "textInput":
        return ((t = e.data), t === yf && pf ? null : t);
      default:
        return null;
    }
  }
  function Yv(t, e) {
    if (Ol)
      return t === "compositionend" || (!vc && gf(t, e))
        ? ((t = ff()), (Eu = fc = ma = null), (Ol = !1), t)
        : null;
    switch (t) {
      case "paste":
        return null;
      case "keypress":
        if (!(e.ctrlKey || e.altKey || e.metaKey) || (e.ctrlKey && e.altKey)) {
          if (e.char && 1 < e.char.length) return e.char;
          if (e.which) return String.fromCharCode(e.which);
        }
        return null;
      case "compositionend":
        return vf && e.locale !== "ko" ? null : e.data;
      default:
        return null;
    }
  }
  var Gv = {
    color: !0,
    date: !0,
    datetime: !0,
    "datetime-local": !0,
    email: !0,
    month: !0,
    number: !0,
    password: !0,
    range: !0,
    search: !0,
    tel: !0,
    text: !0,
    time: !0,
    url: !0,
    week: !0,
  };
  function bf(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return e === "input" ? !!Gv[t.type] : e === "textarea";
  }
  function _f(t, e, a, l) {
    (Al ? (zl ? zl.push(l) : (zl = [l])) : (Al = l),
      (e = gi(e, "onChange")),
      0 < e.length &&
        ((a = new Ou("onChange", "change", null, a, l)), t.push({ event: a, listeners: e })));
  }
  var bn = null,
    _n = null;
  function Xv(t) {
    lh(t, 0);
  }
  function Cu(t) {
    var e = mn(t);
    if (ef(e)) return t;
  }
  function Mf(t, e) {
    if (t === "change") return e;
  }
  var Tf = !1;
  if (ke) {
    var yc;
    if (ke) {
      var pc = "oninput" in document;
      if (!pc) {
        var Rf = document.createElement("div");
        (Rf.setAttribute("oninput", "return;"), (pc = typeof Rf.oninput == "function"));
      }
      yc = pc;
    } else yc = !1;
    Tf = yc && (!document.documentMode || 9 < document.documentMode);
  }
  function Ef() {
    bn && (bn.detachEvent("onpropertychange", Af), (_n = bn = null));
  }
  function Af(t) {
    if (t.propertyName === "value" && Cu(_n)) {
      var e = [];
      (_f(e, _n, t, cc(t)), of(Xv, e));
    }
  }
  function Qv(t, e, a) {
    t === "focusin"
      ? (Ef(), (bn = e), (_n = a), bn.attachEvent("onpropertychange", Af))
      : t === "focusout" && Ef();
  }
  function Vv(t) {
    if (t === "selectionchange" || t === "keyup" || t === "keydown") return Cu(_n);
  }
  function Zv(t, e) {
    if (t === "click") return Cu(e);
  }
  function Kv(t, e) {
    if (t === "input" || t === "change") return Cu(e);
  }
  function Jv(t, e) {
    return (t === e && (t !== 0 || 1 / t === 1 / e)) || (t !== t && e !== e);
  }
  var me = typeof Object.is == "function" ? Object.is : Jv;
  function Mn(t, e) {
    if (me(t, e)) return !0;
    if (typeof t != "object" || t === null || typeof e != "object" || e === null) return !1;
    var a = Object.keys(t),
      l = Object.keys(e);
    if (a.length !== l.length) return !1;
    for (l = 0; l < a.length; l++) {
      var n = a[l];
      if (!Ue.call(e, n) || !me(t[n], e[n])) return !1;
    }
    return !0;
  }
  function zf(t) {
    for (; t && t.firstChild; ) t = t.firstChild;
    return t;
  }
  function Of(t, e) {
    var a = zf(t);
    t = 0;
    for (var l; a; ) {
      if (a.nodeType === 3) {
        if (((l = t + a.textContent.length), t <= e && l >= e)) return { node: a, offset: e - t };
        t = l;
      }
      t: {
        for (; a; ) {
          if (a.nextSibling) {
            a = a.nextSibling;
            break t;
          }
          a = a.parentNode;
        }
        a = void 0;
      }
      a = zf(a);
    }
  }
  function xf(t, e) {
    return t && e
      ? t === e
        ? !0
        : t && t.nodeType === 3
          ? !1
          : e && e.nodeType === 3
            ? xf(t, e.parentNode)
            : "contains" in t
              ? t.contains(e)
              : t.compareDocumentPosition
                ? !!(t.compareDocumentPosition(e) & 16)
                : !1
      : !1;
  }
  function Cf(t) {
    t =
      t != null && t.ownerDocument != null && t.ownerDocument.defaultView != null
        ? t.ownerDocument.defaultView
        : window;
    for (var e = Tu(t.document); e instanceof t.HTMLIFrameElement; ) {
      try {
        var a = typeof e.contentWindow.location.href == "string";
      } catch {
        a = !1;
      }
      if (a) t = e.contentWindow;
      else break;
      e = Tu(t.document);
    }
    return e;
  }
  function gc(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return (
      e &&
      ((e === "input" &&
        (t.type === "text" ||
          t.type === "search" ||
          t.type === "tel" ||
          t.type === "url" ||
          t.type === "password")) ||
        e === "textarea" ||
        t.contentEditable === "true")
    );
  }
  var kv = ke && "documentMode" in document && 11 >= document.documentMode,
    xl = null,
    Sc = null,
    Tn = null,
    bc = !1;
  function Df(t, e, a) {
    var l = a.window === a ? a.document : a.nodeType === 9 ? a : a.ownerDocument;
    bc ||
      xl == null ||
      xl !== Tu(l) ||
      ((l = xl),
      "selectionStart" in l && gc(l)
        ? (l = { start: l.selectionStart, end: l.selectionEnd })
        : ((l = ((l.ownerDocument && l.ownerDocument.defaultView) || window).getSelection()),
          (l = {
            anchorNode: l.anchorNode,
            anchorOffset: l.anchorOffset,
            focusNode: l.focusNode,
            focusOffset: l.focusOffset,
          })),
      (Tn && Mn(Tn, l)) ||
        ((Tn = l),
        (l = gi(Sc, "onSelect")),
        0 < l.length &&
          ((e = new Ou("onSelect", "select", null, e, a)),
          t.push({ event: e, listeners: l }),
          (e.target = xl))));
  }
  function Za(t, e) {
    var a = {};
    return (
      (a[t.toLowerCase()] = e.toLowerCase()),
      (a["Webkit" + t] = "webkit" + e),
      (a["Moz" + t] = "moz" + e),
      a
    );
  }
  var Cl = {
      animationend: Za("Animation", "AnimationEnd"),
      animationiteration: Za("Animation", "AnimationIteration"),
      animationstart: Za("Animation", "AnimationStart"),
      transitionrun: Za("Transition", "TransitionRun"),
      transitionstart: Za("Transition", "TransitionStart"),
      transitioncancel: Za("Transition", "TransitionCancel"),
      transitionend: Za("Transition", "TransitionEnd"),
    },
    _c = {},
    Lf = {};
  ke &&
    ((Lf = document.createElement("div").style),
    "AnimationEvent" in window ||
      (delete Cl.animationend.animation,
      delete Cl.animationiteration.animation,
      delete Cl.animationstart.animation),
    "TransitionEvent" in window || delete Cl.transitionend.transition);
  function Ka(t) {
    if (_c[t]) return _c[t];
    if (!Cl[t]) return t;
    var e = Cl[t],
      a;
    for (a in e) if (e.hasOwnProperty(a) && a in Lf) return (_c[t] = e[a]);
    return t;
  }
  var Uf = Ka("animationend"),
    Bf = Ka("animationiteration"),
    Nf = Ka("animationstart"),
    Wv = Ka("transitionrun"),
    Fv = Ka("transitionstart"),
    Pv = Ka("transitioncancel"),
    Hf = Ka("transitionend"),
    jf = new Map(),
    Mc =
      "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
        " ",
      );
  Mc.push("scrollEnd");
  function Be(t, e) {
    (jf.set(t, e), Qa(e, [t]));
  }
  var Du =
      typeof reportError == "function"
        ? reportError
        : function (t) {
            if (typeof window == "object" && typeof window.ErrorEvent == "function") {
              var e = new window.ErrorEvent("error", {
                bubbles: !0,
                cancelable: !0,
                message:
                  typeof t == "object" && t !== null && typeof t.message == "string"
                    ? String(t.message)
                    : String(t),
                error: t,
              });
              if (!window.dispatchEvent(e)) return;
            } else if (typeof process == "object" && typeof process.emit == "function") {
              process.emit("uncaughtException", t);
              return;
            }
            console.error(t);
          },
    Re = [],
    Dl = 0,
    Tc = 0;
  function Lu() {
    for (var t = Dl, e = (Tc = Dl = 0); e < t; ) {
      var a = Re[e];
      Re[e++] = null;
      var l = Re[e];
      Re[e++] = null;
      var n = Re[e];
      Re[e++] = null;
      var i = Re[e];
      if (((Re[e++] = null), l !== null && n !== null)) {
        var r = l.pending;
        (r === null ? (n.next = n) : ((n.next = r.next), (r.next = n)), (l.pending = n));
      }
      i !== 0 && qf(a, n, i);
    }
  }
  function Uu(t, e, a, l) {
    ((Re[Dl++] = t),
      (Re[Dl++] = e),
      (Re[Dl++] = a),
      (Re[Dl++] = l),
      (Tc |= l),
      (t.lanes |= l),
      (t = t.alternate),
      t !== null && (t.lanes |= l));
  }
  function Rc(t, e, a, l) {
    return (Uu(t, e, a, l), Bu(t));
  }
  function Ja(t, e) {
    return (Uu(t, null, null, e), Bu(t));
  }
  function qf(t, e, a) {
    t.lanes |= a;
    var l = t.alternate;
    l !== null && (l.lanes |= a);
    for (var n = !1, i = t.return; i !== null; )
      ((i.childLanes |= a),
        (l = i.alternate),
        l !== null && (l.childLanes |= a),
        i.tag === 22 && ((t = i.stateNode), t === null || t._visibility & 1 || (n = !0)),
        (t = i),
        (i = i.return));
    return t.tag === 3
      ? ((i = t.stateNode),
        n &&
          e !== null &&
          ((n = 31 - he(a)),
          (t = i.hiddenUpdates),
          (l = t[n]),
          l === null ? (t[n] = [e]) : l.push(e),
          (e.lane = a | 536870912)),
        i)
      : null;
  }
  function Bu(t) {
    if (50 < Zn) throw ((Zn = 0), (Us = null), Error(o(185)));
    for (var e = t.return; e !== null; ) ((t = e), (e = t.return));
    return t.tag === 3 ? t.stateNode : null;
  }
  var Ll = {};
  function $v(t, e, a, l) {
    ((this.tag = t),
      (this.key = a),
      (this.sibling =
        this.child =
        this.return =
        this.stateNode =
        this.type =
        this.elementType =
          null),
      (this.index = 0),
      (this.refCleanup = this.ref = null),
      (this.pendingProps = e),
      (this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null),
      (this.mode = l),
      (this.subtreeFlags = this.flags = 0),
      (this.deletions = null),
      (this.childLanes = this.lanes = 0),
      (this.alternate = null));
  }
  function ve(t, e, a, l) {
    return new $v(t, e, a, l);
  }
  function Ec(t) {
    return ((t = t.prototype), !(!t || !t.isReactComponent));
  }
  function We(t, e) {
    var a = t.alternate;
    return (
      a === null
        ? ((a = ve(t.tag, e, t.key, t.mode)),
          (a.elementType = t.elementType),
          (a.type = t.type),
          (a.stateNode = t.stateNode),
          (a.alternate = t),
          (t.alternate = a))
        : ((a.pendingProps = e),
          (a.type = t.type),
          (a.flags = 0),
          (a.subtreeFlags = 0),
          (a.deletions = null)),
      (a.flags = t.flags & 65011712),
      (a.childLanes = t.childLanes),
      (a.lanes = t.lanes),
      (a.child = t.child),
      (a.memoizedProps = t.memoizedProps),
      (a.memoizedState = t.memoizedState),
      (a.updateQueue = t.updateQueue),
      (e = t.dependencies),
      (a.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }),
      (a.sibling = t.sibling),
      (a.index = t.index),
      (a.ref = t.ref),
      (a.refCleanup = t.refCleanup),
      a
    );
  }
  function wf(t, e) {
    t.flags &= 65011714;
    var a = t.alternate;
    return (
      a === null
        ? ((t.childLanes = 0),
          (t.lanes = e),
          (t.child = null),
          (t.subtreeFlags = 0),
          (t.memoizedProps = null),
          (t.memoizedState = null),
          (t.updateQueue = null),
          (t.dependencies = null),
          (t.stateNode = null))
        : ((t.childLanes = a.childLanes),
          (t.lanes = a.lanes),
          (t.child = a.child),
          (t.subtreeFlags = 0),
          (t.deletions = null),
          (t.memoizedProps = a.memoizedProps),
          (t.memoizedState = a.memoizedState),
          (t.updateQueue = a.updateQueue),
          (t.type = a.type),
          (e = a.dependencies),
          (t.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext })),
      t
    );
  }
  function Nu(t, e, a, l, n, i) {
    var r = 0;
    if (((l = t), typeof t == "function")) Ec(t) && (r = 1);
    else if (typeof t == "string")
      r = l0(t, a, Z.current) ? 26 : t === "html" || t === "head" || t === "body" ? 27 : 5;
    else
      t: switch (t) {
        case K:
          return ((t = ve(31, a, e, n)), (t.elementType = K), (t.lanes = i), t);
        case L:
          return ka(a.children, n, i, e);
        case H:
          ((r = 8), (n |= 24));
          break;
        case D:
          return ((t = ve(12, a, e, n | 2)), (t.elementType = D), (t.lanes = i), t);
        case k:
          return ((t = ve(13, a, e, n)), (t.elementType = k), (t.lanes = i), t);
        case W:
          return ((t = ve(19, a, e, n)), (t.elementType = W), (t.lanes = i), t);
        default:
          if (typeof t == "object" && t !== null)
            switch (t.$$typeof) {
              case X:
                r = 10;
                break t;
              case Y:
                r = 9;
                break t;
              case V:
                r = 11;
                break t;
              case w:
                r = 14;
                break t;
              case J:
                ((r = 16), (l = null));
                break t;
            }
          ((r = 29), (a = Error(o(130, t === null ? "null" : typeof t, ""))), (l = null));
      }
    return ((e = ve(r, a, e, n)), (e.elementType = t), (e.type = l), (e.lanes = i), e);
  }
  function ka(t, e, a, l) {
    return ((t = ve(7, t, l, e)), (t.lanes = a), t);
  }
  function Ac(t, e, a) {
    return ((t = ve(6, t, null, e)), (t.lanes = a), t);
  }
  function Yf(t) {
    var e = ve(18, null, null, 0);
    return ((e.stateNode = t), e);
  }
  function zc(t, e, a) {
    return (
      (e = ve(4, t.children !== null ? t.children : [], t.key, e)),
      (e.lanes = a),
      (e.stateNode = {
        containerInfo: t.containerInfo,
        pendingChildren: null,
        implementation: t.implementation,
      }),
      e
    );
  }
  var Gf = new WeakMap();
  function Ee(t, e) {
    if (typeof t == "object" && t !== null) {
      var a = Gf.get(t);
      return a !== void 0 ? a : ((e = { value: t, source: e, stack: pl(e) }), Gf.set(t, e), e);
    }
    return { value: t, source: e, stack: pl(e) };
  }
  var Ul = [],
    Bl = 0,
    Hu = null,
    Rn = 0,
    Ae = [],
    ze = 0,
    va = null,
    we = 1,
    Ye = "";
  function Fe(t, e) {
    ((Ul[Bl++] = Rn), (Ul[Bl++] = Hu), (Hu = t), (Rn = e));
  }
  function Xf(t, e, a) {
    ((Ae[ze++] = we), (Ae[ze++] = Ye), (Ae[ze++] = va), (va = t));
    var l = we;
    t = Ye;
    var n = 32 - he(l) - 1;
    ((l &= ~(1 << n)), (a += 1));
    var i = 32 - he(e) + n;
    if (30 < i) {
      var r = n - (n % 5);
      ((i = (l & ((1 << r) - 1)).toString(32)),
        (l >>= r),
        (n -= r),
        (we = (1 << (32 - he(e) + n)) | (a << n) | l),
        (Ye = i + t));
    } else ((we = (1 << i) | (a << n) | l), (Ye = t));
  }
  function Oc(t) {
    t.return !== null && (Fe(t, 1), Xf(t, 1, 0));
  }
  function xc(t) {
    for (; t === Hu; ) ((Hu = Ul[--Bl]), (Ul[Bl] = null), (Rn = Ul[--Bl]), (Ul[Bl] = null));
    for (; t === va; )
      ((va = Ae[--ze]),
        (Ae[ze] = null),
        (Ye = Ae[--ze]),
        (Ae[ze] = null),
        (we = Ae[--ze]),
        (Ae[ze] = null));
  }
  function Qf(t, e) {
    ((Ae[ze++] = we), (Ae[ze++] = Ye), (Ae[ze++] = va), (we = e.id), (Ye = e.overflow), (va = t));
  }
  var Ft = null,
    Lt = null,
    gt = !1,
    ya = null,
    Oe = !1,
    Cc = Error(o(519));
  function pa(t) {
    var e = Error(
      o(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", ""),
    );
    throw (En(Ee(e, t)), Cc);
  }
  function Vf(t) {
    var e = t.stateNode,
      a = t.type,
      l = t.memoizedProps;
    switch (((e[Wt] = t), (e[ne] = l), a)) {
      case "dialog":
        (ht("cancel", e), ht("close", e));
        break;
      case "iframe":
      case "object":
      case "embed":
        ht("load", e);
        break;
      case "video":
      case "audio":
        for (a = 0; a < Jn.length; a++) ht(Jn[a], e);
        break;
      case "source":
        ht("error", e);
        break;
      case "img":
      case "image":
      case "link":
        (ht("error", e), ht("load", e));
        break;
      case "details":
        ht("toggle", e);
        break;
      case "input":
        (ht("invalid", e),
          af(e, l.value, l.defaultValue, l.checked, l.defaultChecked, l.type, l.name, !0));
        break;
      case "select":
        ht("invalid", e);
        break;
      case "textarea":
        (ht("invalid", e), nf(e, l.value, l.defaultValue, l.children));
    }
    ((a = l.children),
      (typeof a != "string" && typeof a != "number" && typeof a != "bigint") ||
      e.textContent === "" + a ||
      l.suppressHydrationWarning === !0 ||
      ch(e.textContent, a)
        ? (l.popover != null && (ht("beforetoggle", e), ht("toggle", e)),
          l.onScroll != null && ht("scroll", e),
          l.onScrollEnd != null && ht("scrollend", e),
          l.onClick != null && (e.onclick = Je),
          (e = !0))
        : (e = !1),
      e || pa(t, !0));
  }
  function Zf(t) {
    for (Ft = t.return; Ft; )
      switch (Ft.tag) {
        case 5:
        case 31:
        case 13:
          Oe = !1;
          return;
        case 27:
        case 3:
          Oe = !0;
          return;
        default:
          Ft = Ft.return;
      }
  }
  function Nl(t) {
    if (t !== Ft) return !1;
    if (!gt) return (Zf(t), (gt = !0), !1);
    var e = t.tag,
      a;
    if (
      ((a = e !== 3 && e !== 27) &&
        ((a = e === 5) &&
          ((a = t.type), (a = !(a !== "form" && a !== "button") || ks(t.type, t.memoizedProps))),
        (a = !a)),
      a && Lt && pa(t),
      Zf(t),
      e === 13)
    ) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t)) throw Error(o(317));
      Lt = yh(t);
    } else if (e === 31) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t)) throw Error(o(317));
      Lt = yh(t);
    } else
      e === 27
        ? ((e = Lt), Da(t.type) ? ((t = Is), (Is = null), (Lt = t)) : (Lt = e))
        : (Lt = Ft ? Ce(t.stateNode.nextSibling) : null);
    return !0;
  }
  function Wa() {
    ((Lt = Ft = null), (gt = !1));
  }
  function Dc() {
    var t = ya;
    return (t !== null && (oe === null ? (oe = t) : oe.push.apply(oe, t), (ya = null)), t);
  }
  function En(t) {
    ya === null ? (ya = [t]) : ya.push(t);
  }
  var Lc = T(null),
    Fa = null,
    Pe = null;
  function ga(t, e, a) {
    (Q(Lc, e._currentValue), (e._currentValue = a));
  }
  function $e(t) {
    ((t._currentValue = Lc.current), j(Lc));
  }
  function Uc(t, e, a) {
    for (; t !== null; ) {
      var l = t.alternate;
      if (
        ((t.childLanes & e) !== e
          ? ((t.childLanes |= e), l !== null && (l.childLanes |= e))
          : l !== null && (l.childLanes & e) !== e && (l.childLanes |= e),
        t === a)
      )
        break;
      t = t.return;
    }
  }
  function Bc(t, e, a, l) {
    var n = t.child;
    for (n !== null && (n.return = t); n !== null; ) {
      var i = n.dependencies;
      if (i !== null) {
        var r = n.child;
        i = i.firstContext;
        t: for (; i !== null; ) {
          var h = i;
          i = n;
          for (var _ = 0; _ < e.length; _++)
            if (h.context === e[_]) {
              ((i.lanes |= a),
                (h = i.alternate),
                h !== null && (h.lanes |= a),
                Uc(i.return, a, t),
                l || (r = null));
              break t;
            }
          i = h.next;
        }
      } else if (n.tag === 18) {
        if (((r = n.return), r === null)) throw Error(o(341));
        ((r.lanes |= a), (i = r.alternate), i !== null && (i.lanes |= a), Uc(r, a, t), (r = null));
      } else r = n.child;
      if (r !== null) r.return = n;
      else
        for (r = n; r !== null; ) {
          if (r === t) {
            r = null;
            break;
          }
          if (((n = r.sibling), n !== null)) {
            ((n.return = r.return), (r = n));
            break;
          }
          r = r.return;
        }
      n = r;
    }
  }
  function Hl(t, e, a, l) {
    t = null;
    for (var n = e, i = !1; n !== null; ) {
      if (!i) {
        if ((n.flags & 524288) !== 0) i = !0;
        else if ((n.flags & 262144) !== 0) break;
      }
      if (n.tag === 10) {
        var r = n.alternate;
        if (r === null) throw Error(o(387));
        if (((r = r.memoizedProps), r !== null)) {
          var h = n.type;
          me(n.pendingProps.value, r.value) || (t !== null ? t.push(h) : (t = [h]));
        }
      } else if (n === mt.current) {
        if (((r = n.alternate), r === null)) throw Error(o(387));
        r.memoizedState.memoizedState !== n.memoizedState.memoizedState &&
          (t !== null ? t.push($n) : (t = [$n]));
      }
      n = n.return;
    }
    (t !== null && Bc(e, t, a, l), (e.flags |= 262144));
  }
  function ju(t) {
    for (t = t.firstContext; t !== null; ) {
      if (!me(t.context._currentValue, t.memoizedValue)) return !0;
      t = t.next;
    }
    return !1;
  }
  function Pa(t) {
    ((Fa = t), (Pe = null), (t = t.dependencies), t !== null && (t.firstContext = null));
  }
  function Pt(t) {
    return Kf(Fa, t);
  }
  function qu(t, e) {
    return (Fa === null && Pa(t), Kf(t, e));
  }
  function Kf(t, e) {
    var a = e._currentValue;
    if (((e = { context: e, memoizedValue: a, next: null }), Pe === null)) {
      if (t === null) throw Error(o(308));
      ((Pe = e), (t.dependencies = { lanes: 0, firstContext: e }), (t.flags |= 524288));
    } else Pe = Pe.next = e;
    return a;
  }
  var Iv =
      typeof AbortController < "u"
        ? AbortController
        : function () {
            var t = [],
              e = (this.signal = {
                aborted: !1,
                addEventListener: function (a, l) {
                  t.push(l);
                },
              });
            this.abort = function () {
              ((e.aborted = !0),
                t.forEach(function (a) {
                  return a();
                }));
            };
          },
    ty = u.unstable_scheduleCallback,
    ey = u.unstable_NormalPriority,
    Xt = {
      $$typeof: X,
      Consumer: null,
      Provider: null,
      _currentValue: null,
      _currentValue2: null,
      _threadCount: 0,
    };
  function Nc() {
    return { controller: new Iv(), data: new Map(), refCount: 0 };
  }
  function An(t) {
    (t.refCount--,
      t.refCount === 0 &&
        ty(ey, function () {
          t.controller.abort();
        }));
  }
  var zn = null,
    Hc = 0,
    jl = 0,
    ql = null;
  function ay(t, e) {
    if (zn === null) {
      var a = (zn = []);
      ((Hc = 0),
        (jl = ws()),
        (ql = {
          status: "pending",
          value: void 0,
          then: function (l) {
            a.push(l);
          },
        }));
    }
    return (Hc++, e.then(Jf, Jf), e);
  }
  function Jf() {
    if (--Hc === 0 && zn !== null) {
      ql !== null && (ql.status = "fulfilled");
      var t = zn;
      ((zn = null), (jl = 0), (ql = null));
      for (var e = 0; e < t.length; e++) (0, t[e])();
    }
  }
  function ly(t, e) {
    var a = [],
      l = {
        status: "pending",
        value: null,
        reason: null,
        then: function (n) {
          a.push(n);
        },
      };
    return (
      t.then(
        function () {
          ((l.status = "fulfilled"), (l.value = e));
          for (var n = 0; n < a.length; n++) (0, a[n])(e);
        },
        function (n) {
          for (l.status = "rejected", l.reason = n, n = 0; n < a.length; n++) (0, a[n])(void 0);
        },
      ),
      l
    );
  }
  var kf = U.S;
  U.S = function (t, e) {
    ((Dd = rt()),
      typeof e == "object" && e !== null && typeof e.then == "function" && ay(t, e),
      kf !== null && kf(t, e));
  };
  var $a = T(null);
  function jc() {
    var t = $a.current;
    return t !== null ? t : Ct.pooledCache;
  }
  function wu(t, e) {
    e === null ? Q($a, $a.current) : Q($a, e.pool);
  }
  function Wf() {
    var t = jc();
    return t === null ? null : { parent: Xt._currentValue, pool: t };
  }
  var wl = Error(o(460)),
    qc = Error(o(474)),
    Yu = Error(o(542)),
    Gu = { then: function () {} };
  function Ff(t) {
    return ((t = t.status), t === "fulfilled" || t === "rejected");
  }
  function Pf(t, e, a) {
    switch (
      ((a = t[a]), a === void 0 ? t.push(e) : a !== e && (e.then(Je, Je), (e = a)), e.status)
    ) {
      case "fulfilled":
        return e.value;
      case "rejected":
        throw ((t = e.reason), If(t), t);
      default:
        if (typeof e.status == "string") e.then(Je, Je);
        else {
          if (((t = Ct), t !== null && 100 < t.shellSuspendCounter)) throw Error(o(482));
          ((t = e),
            (t.status = "pending"),
            t.then(
              function (l) {
                if (e.status === "pending") {
                  var n = e;
                  ((n.status = "fulfilled"), (n.value = l));
                }
              },
              function (l) {
                if (e.status === "pending") {
                  var n = e;
                  ((n.status = "rejected"), (n.reason = l));
                }
              },
            ));
        }
        switch (e.status) {
          case "fulfilled":
            return e.value;
          case "rejected":
            throw ((t = e.reason), If(t), t);
        }
        throw ((tl = e), wl);
    }
  }
  function Ia(t) {
    try {
      var e = t._init;
      return e(t._payload);
    } catch (a) {
      throw a !== null && typeof a == "object" && typeof a.then == "function" ? ((tl = a), wl) : a;
    }
  }
  var tl = null;
  function $f() {
    if (tl === null) throw Error(o(459));
    var t = tl;
    return ((tl = null), t);
  }
  function If(t) {
    if (t === wl || t === Yu) throw Error(o(483));
  }
  var Yl = null,
    On = 0;
  function Xu(t) {
    var e = On;
    return ((On += 1), Yl === null && (Yl = []), Pf(Yl, t, e));
  }
  function xn(t, e) {
    ((e = e.props.ref), (t.ref = e !== void 0 ? e : null));
  }
  function Qu(t, e) {
    throw e.$$typeof === b
      ? Error(o(525))
      : ((t = Object.prototype.toString.call(e)),
        Error(
          o(
            31,
            t === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : t,
          ),
        ));
  }
  function tr(t) {
    function e(E, R) {
      if (t) {
        var z = E.deletions;
        z === null ? ((E.deletions = [R]), (E.flags |= 16)) : z.push(R);
      }
    }
    function a(E, R) {
      if (!t) return null;
      for (; R !== null; ) (e(E, R), (R = R.sibling));
      return null;
    }
    function l(E) {
      for (var R = new Map(); E !== null; )
        (E.key !== null ? R.set(E.key, E) : R.set(E.index, E), (E = E.sibling));
      return R;
    }
    function n(E, R) {
      return ((E = We(E, R)), (E.index = 0), (E.sibling = null), E);
    }
    function i(E, R, z) {
      return (
        (E.index = z),
        t
          ? ((z = E.alternate),
            z !== null
              ? ((z = z.index), z < R ? ((E.flags |= 67108866), R) : z)
              : ((E.flags |= 67108866), R))
          : ((E.flags |= 1048576), R)
      );
    }
    function r(E) {
      return (t && E.alternate === null && (E.flags |= 67108866), E);
    }
    function h(E, R, z, N) {
      return R === null || R.tag !== 6
        ? ((R = Ac(z, E.mode, N)), (R.return = E), R)
        : ((R = n(R, z)), (R.return = E), R);
    }
    function _(E, R, z, N) {
      var tt = z.type;
      return tt === L
        ? B(E, R, z.props.children, N, z.key)
        : R !== null &&
            (R.elementType === tt ||
              (typeof tt == "object" && tt !== null && tt.$$typeof === J && Ia(tt) === R.type))
          ? ((R = n(R, z.props)), xn(R, z), (R.return = E), R)
          : ((R = Nu(z.type, z.key, z.props, null, E.mode, N)), xn(R, z), (R.return = E), R);
    }
    function O(E, R, z, N) {
      return R === null ||
        R.tag !== 4 ||
        R.stateNode.containerInfo !== z.containerInfo ||
        R.stateNode.implementation !== z.implementation
        ? ((R = zc(z, E.mode, N)), (R.return = E), R)
        : ((R = n(R, z.children || [])), (R.return = E), R);
    }
    function B(E, R, z, N, tt) {
      return R === null || R.tag !== 7
        ? ((R = ka(z, E.mode, N, tt)), (R.return = E), R)
        : ((R = n(R, z)), (R.return = E), R);
    }
    function q(E, R, z) {
      if ((typeof R == "string" && R !== "") || typeof R == "number" || typeof R == "bigint")
        return ((R = Ac("" + R, E.mode, z)), (R.return = E), R);
      if (typeof R == "object" && R !== null) {
        switch (R.$$typeof) {
          case M:
            return ((z = Nu(R.type, R.key, R.props, null, E.mode, z)), xn(z, R), (z.return = E), z);
          case A:
            return ((R = zc(R, E.mode, z)), (R.return = E), R);
          case J:
            return ((R = Ia(R)), q(E, R, z));
        }
        if (At(R) || ft(R)) return ((R = ka(R, E.mode, z, null)), (R.return = E), R);
        if (typeof R.then == "function") return q(E, Xu(R), z);
        if (R.$$typeof === X) return q(E, qu(E, R), z);
        Qu(E, R);
      }
      return null;
    }
    function x(E, R, z, N) {
      var tt = R !== null ? R.key : null;
      if ((typeof z == "string" && z !== "") || typeof z == "number" || typeof z == "bigint")
        return tt !== null ? null : h(E, R, "" + z, N);
      if (typeof z == "object" && z !== null) {
        switch (z.$$typeof) {
          case M:
            return z.key === tt ? _(E, R, z, N) : null;
          case A:
            return z.key === tt ? O(E, R, z, N) : null;
          case J:
            return ((z = Ia(z)), x(E, R, z, N));
        }
        if (At(z) || ft(z)) return tt !== null ? null : B(E, R, z, N, null);
        if (typeof z.then == "function") return x(E, R, Xu(z), N);
        if (z.$$typeof === X) return x(E, R, qu(E, z), N);
        Qu(E, z);
      }
      return null;
    }
    function C(E, R, z, N, tt) {
      if ((typeof N == "string" && N !== "") || typeof N == "number" || typeof N == "bigint")
        return ((E = E.get(z) || null), h(R, E, "" + N, tt));
      if (typeof N == "object" && N !== null) {
        switch (N.$$typeof) {
          case M:
            return ((E = E.get(N.key === null ? z : N.key) || null), _(R, E, N, tt));
          case A:
            return ((E = E.get(N.key === null ? z : N.key) || null), O(R, E, N, tt));
          case J:
            return ((N = Ia(N)), C(E, R, z, N, tt));
        }
        if (At(N) || ft(N)) return ((E = E.get(z) || null), B(R, E, N, tt, null));
        if (typeof N.then == "function") return C(E, R, z, Xu(N), tt);
        if (N.$$typeof === X) return C(E, R, z, qu(R, N), tt);
        Qu(R, N);
      }
      return null;
    }
    function F(E, R, z, N) {
      for (
        var tt = null, bt = null, $ = R, st = (R = 0), yt = null;
        $ !== null && st < z.length;
        st++
      ) {
        $.index > st ? ((yt = $), ($ = null)) : (yt = $.sibling);
        var _t = x(E, $, z[st], N);
        if (_t === null) {
          $ === null && ($ = yt);
          break;
        }
        (t && $ && _t.alternate === null && e(E, $),
          (R = i(_t, R, st)),
          bt === null ? (tt = _t) : (bt.sibling = _t),
          (bt = _t),
          ($ = yt));
      }
      if (st === z.length) return (a(E, $), gt && Fe(E, st), tt);
      if ($ === null) {
        for (; st < z.length; st++)
          (($ = q(E, z[st], N)),
            $ !== null && ((R = i($, R, st)), bt === null ? (tt = $) : (bt.sibling = $), (bt = $)));
        return (gt && Fe(E, st), tt);
      }
      for ($ = l($); st < z.length; st++)
        ((yt = C($, E, st, z[st], N)),
          yt !== null &&
            (t && yt.alternate !== null && $.delete(yt.key === null ? st : yt.key),
            (R = i(yt, R, st)),
            bt === null ? (tt = yt) : (bt.sibling = yt),
            (bt = yt)));
      return (
        t &&
          $.forEach(function (Ha) {
            return e(E, Ha);
          }),
        gt && Fe(E, st),
        tt
      );
    }
    function at(E, R, z, N) {
      if (z == null) throw Error(o(151));
      for (
        var tt = null, bt = null, $ = R, st = (R = 0), yt = null, _t = z.next();
        $ !== null && !_t.done;
        st++, _t = z.next()
      ) {
        $.index > st ? ((yt = $), ($ = null)) : (yt = $.sibling);
        var Ha = x(E, $, _t.value, N);
        if (Ha === null) {
          $ === null && ($ = yt);
          break;
        }
        (t && $ && Ha.alternate === null && e(E, $),
          (R = i(Ha, R, st)),
          bt === null ? (tt = Ha) : (bt.sibling = Ha),
          (bt = Ha),
          ($ = yt));
      }
      if (_t.done) return (a(E, $), gt && Fe(E, st), tt);
      if ($ === null) {
        for (; !_t.done; st++, _t = z.next())
          ((_t = q(E, _t.value, N)),
            _t !== null &&
              ((R = i(_t, R, st)), bt === null ? (tt = _t) : (bt.sibling = _t), (bt = _t)));
        return (gt && Fe(E, st), tt);
      }
      for ($ = l($); !_t.done; st++, _t = z.next())
        ((_t = C($, E, st, _t.value, N)),
          _t !== null &&
            (t && _t.alternate !== null && $.delete(_t.key === null ? st : _t.key),
            (R = i(_t, R, st)),
            bt === null ? (tt = _t) : (bt.sibling = _t),
            (bt = _t)));
      return (
        t &&
          $.forEach(function (m0) {
            return e(E, m0);
          }),
        gt && Fe(E, st),
        tt
      );
    }
    function xt(E, R, z, N) {
      if (
        (typeof z == "object" &&
          z !== null &&
          z.type === L &&
          z.key === null &&
          (z = z.props.children),
        typeof z == "object" && z !== null)
      ) {
        switch (z.$$typeof) {
          case M:
            t: {
              for (var tt = z.key; R !== null; ) {
                if (R.key === tt) {
                  if (((tt = z.type), tt === L)) {
                    if (R.tag === 7) {
                      (a(E, R.sibling), (N = n(R, z.props.children)), (N.return = E), (E = N));
                      break t;
                    }
                  } else if (
                    R.elementType === tt ||
                    (typeof tt == "object" && tt !== null && tt.$$typeof === J && Ia(tt) === R.type)
                  ) {
                    (a(E, R.sibling), (N = n(R, z.props)), xn(N, z), (N.return = E), (E = N));
                    break t;
                  }
                  a(E, R);
                  break;
                } else e(E, R);
                R = R.sibling;
              }
              z.type === L
                ? ((N = ka(z.props.children, E.mode, N, z.key)), (N.return = E), (E = N))
                : ((N = Nu(z.type, z.key, z.props, null, E.mode, N)),
                  xn(N, z),
                  (N.return = E),
                  (E = N));
            }
            return r(E);
          case A:
            t: {
              for (tt = z.key; R !== null; ) {
                if (R.key === tt)
                  if (
                    R.tag === 4 &&
                    R.stateNode.containerInfo === z.containerInfo &&
                    R.stateNode.implementation === z.implementation
                  ) {
                    (a(E, R.sibling), (N = n(R, z.children || [])), (N.return = E), (E = N));
                    break t;
                  } else {
                    a(E, R);
                    break;
                  }
                else e(E, R);
                R = R.sibling;
              }
              ((N = zc(z, E.mode, N)), (N.return = E), (E = N));
            }
            return r(E);
          case J:
            return ((z = Ia(z)), xt(E, R, z, N));
        }
        if (At(z)) return F(E, R, z, N);
        if (ft(z)) {
          if (((tt = ft(z)), typeof tt != "function")) throw Error(o(150));
          return ((z = tt.call(z)), at(E, R, z, N));
        }
        if (typeof z.then == "function") return xt(E, R, Xu(z), N);
        if (z.$$typeof === X) return xt(E, R, qu(E, z), N);
        Qu(E, z);
      }
      return (typeof z == "string" && z !== "") || typeof z == "number" || typeof z == "bigint"
        ? ((z = "" + z),
          R !== null && R.tag === 6
            ? (a(E, R.sibling), (N = n(R, z)), (N.return = E), (E = N))
            : (a(E, R), (N = Ac(z, E.mode, N)), (N.return = E), (E = N)),
          r(E))
        : a(E, R);
    }
    return function (E, R, z, N) {
      try {
        On = 0;
        var tt = xt(E, R, z, N);
        return ((Yl = null), tt);
      } catch ($) {
        if ($ === wl || $ === Yu) throw $;
        var bt = ve(29, $, null, E.mode);
        return ((bt.lanes = N), (bt.return = E), bt);
      }
    };
  }
  var el = tr(!0),
    er = tr(!1),
    Sa = !1;
  function wc(t) {
    t.updateQueue = {
      baseState: t.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null,
    };
  }
  function Yc(t, e) {
    ((t = t.updateQueue),
      e.updateQueue === t &&
        (e.updateQueue = {
          baseState: t.baseState,
          firstBaseUpdate: t.firstBaseUpdate,
          lastBaseUpdate: t.lastBaseUpdate,
          shared: t.shared,
          callbacks: null,
        }));
  }
  function ba(t) {
    return { lane: t, tag: 0, payload: null, callback: null, next: null };
  }
  function _a(t, e, a) {
    var l = t.updateQueue;
    if (l === null) return null;
    if (((l = l.shared), (Tt & 2) !== 0)) {
      var n = l.pending;
      return (
        n === null ? (e.next = e) : ((e.next = n.next), (n.next = e)),
        (l.pending = e),
        (e = Bu(t)),
        qf(t, null, a),
        e
      );
    }
    return (Uu(t, l, e, a), Bu(t));
  }
  function Cn(t, e, a) {
    if (((e = e.updateQueue), e !== null && ((e = e.shared), (a & 4194048) !== 0))) {
      var l = e.lanes;
      ((l &= t.pendingLanes), (a |= l), (e.lanes = a), Zo(t, a));
    }
  }
  function Gc(t, e) {
    var a = t.updateQueue,
      l = t.alternate;
    if (l !== null && ((l = l.updateQueue), a === l)) {
      var n = null,
        i = null;
      if (((a = a.firstBaseUpdate), a !== null)) {
        do {
          var r = { lane: a.lane, tag: a.tag, payload: a.payload, callback: null, next: null };
          (i === null ? (n = i = r) : (i = i.next = r), (a = a.next));
        } while (a !== null);
        i === null ? (n = i = e) : (i = i.next = e);
      } else n = i = e;
      ((a = {
        baseState: l.baseState,
        firstBaseUpdate: n,
        lastBaseUpdate: i,
        shared: l.shared,
        callbacks: l.callbacks,
      }),
        (t.updateQueue = a));
      return;
    }
    ((t = a.lastBaseUpdate),
      t === null ? (a.firstBaseUpdate = e) : (t.next = e),
      (a.lastBaseUpdate = e));
  }
  var Xc = !1;
  function Dn() {
    if (Xc) {
      var t = ql;
      if (t !== null) throw t;
    }
  }
  function Ln(t, e, a, l) {
    Xc = !1;
    var n = t.updateQueue;
    Sa = !1;
    var i = n.firstBaseUpdate,
      r = n.lastBaseUpdate,
      h = n.shared.pending;
    if (h !== null) {
      n.shared.pending = null;
      var _ = h,
        O = _.next;
      ((_.next = null), r === null ? (i = O) : (r.next = O), (r = _));
      var B = t.alternate;
      B !== null &&
        ((B = B.updateQueue),
        (h = B.lastBaseUpdate),
        h !== r && (h === null ? (B.firstBaseUpdate = O) : (h.next = O), (B.lastBaseUpdate = _)));
    }
    if (i !== null) {
      var q = n.baseState;
      ((r = 0), (B = O = _ = null), (h = i));
      do {
        var x = h.lane & -536870913,
          C = x !== h.lane;
        if (C ? (vt & x) === x : (l & x) === x) {
          (x !== 0 && x === jl && (Xc = !0),
            B !== null &&
              (B = B.next =
                { lane: 0, tag: h.tag, payload: h.payload, callback: null, next: null }));
          t: {
            var F = t,
              at = h;
            x = e;
            var xt = a;
            switch (at.tag) {
              case 1:
                if (((F = at.payload), typeof F == "function")) {
                  q = F.call(xt, q, x);
                  break t;
                }
                q = F;
                break t;
              case 3:
                F.flags = (F.flags & -65537) | 128;
              case 0:
                if (
                  ((F = at.payload), (x = typeof F == "function" ? F.call(xt, q, x) : F), x == null)
                )
                  break t;
                q = g({}, q, x);
                break t;
              case 2:
                Sa = !0;
            }
          }
          ((x = h.callback),
            x !== null &&
              ((t.flags |= 64),
              C && (t.flags |= 8192),
              (C = n.callbacks),
              C === null ? (n.callbacks = [x]) : C.push(x)));
        } else
          ((C = { lane: x, tag: h.tag, payload: h.payload, callback: h.callback, next: null }),
            B === null ? ((O = B = C), (_ = q)) : (B = B.next = C),
            (r |= x));
        if (((h = h.next), h === null)) {
          if (((h = n.shared.pending), h === null)) break;
          ((C = h),
            (h = C.next),
            (C.next = null),
            (n.lastBaseUpdate = C),
            (n.shared.pending = null));
        }
      } while (!0);
      (B === null && (_ = q),
        (n.baseState = _),
        (n.firstBaseUpdate = O),
        (n.lastBaseUpdate = B),
        i === null && (n.shared.lanes = 0),
        (Aa |= r),
        (t.lanes = r),
        (t.memoizedState = q));
    }
  }
  function ar(t, e) {
    if (typeof t != "function") throw Error(o(191, t));
    t.call(e);
  }
  function lr(t, e) {
    var a = t.callbacks;
    if (a !== null) for (t.callbacks = null, t = 0; t < a.length; t++) ar(a[t], e);
  }
  var Gl = T(null),
    Vu = T(0);
  function nr(t, e) {
    ((t = ca), Q(Vu, t), Q(Gl, e), (ca = t | e.baseLanes));
  }
  function Qc() {
    (Q(Vu, ca), Q(Gl, Gl.current));
  }
  function Vc() {
    ((ca = Vu.current), j(Gl), j(Vu));
  }
  var ye = T(null),
    xe = null;
  function Ma(t) {
    var e = t.alternate;
    (Q(Yt, Yt.current & 1),
      Q(ye, t),
      xe === null && (e === null || Gl.current !== null || e.memoizedState !== null) && (xe = t));
  }
  function Zc(t) {
    (Q(Yt, Yt.current), Q(ye, t), xe === null && (xe = t));
  }
  function ur(t) {
    t.tag === 22 ? (Q(Yt, Yt.current), Q(ye, t), xe === null && (xe = t)) : Ta();
  }
  function Ta() {
    (Q(Yt, Yt.current), Q(ye, ye.current));
  }
  function pe(t) {
    (j(ye), xe === t && (xe = null), j(Yt));
  }
  var Yt = T(0);
  function Zu(t) {
    for (var e = t; e !== null; ) {
      if (e.tag === 13) {
        var a = e.memoizedState;
        if (a !== null && ((a = a.dehydrated), a === null || Ps(a) || $s(a))) return e;
      } else if (
        e.tag === 19 &&
        (e.memoizedProps.revealOrder === "forwards" ||
          e.memoizedProps.revealOrder === "backwards" ||
          e.memoizedProps.revealOrder === "unstable_legacy-backwards" ||
          e.memoizedProps.revealOrder === "together")
      ) {
        if ((e.flags & 128) !== 0) return e;
      } else if (e.child !== null) {
        ((e.child.return = e), (e = e.child));
        continue;
      }
      if (e === t) break;
      for (; e.sibling === null; ) {
        if (e.return === null || e.return === t) return null;
        e = e.return;
      }
      ((e.sibling.return = e.return), (e = e.sibling));
    }
    return null;
  }
  var Ie = 0,
    ct = null,
    zt = null,
    Qt = null,
    Ku = !1,
    Xl = !1,
    al = !1,
    Ju = 0,
    Un = 0,
    Ql = null,
    ny = 0;
  function jt() {
    throw Error(o(321));
  }
  function Kc(t, e) {
    if (e === null) return !1;
    for (var a = 0; a < e.length && a < t.length; a++) if (!me(t[a], e[a])) return !1;
    return !0;
  }
  function Jc(t, e, a, l, n, i) {
    return (
      (Ie = i),
      (ct = e),
      (e.memoizedState = null),
      (e.updateQueue = null),
      (e.lanes = 0),
      (U.H = t === null || t.memoizedState === null ? Xr : ss),
      (al = !1),
      (i = a(l, n)),
      (al = !1),
      Xl && (i = cr(e, a, l, n)),
      ir(t),
      i
    );
  }
  function ir(t) {
    U.H = Hn;
    var e = zt !== null && zt.next !== null;
    if (((Ie = 0), (Qt = zt = ct = null), (Ku = !1), (Un = 0), (Ql = null), e)) throw Error(o(300));
    t === null || Vt || ((t = t.dependencies), t !== null && ju(t) && (Vt = !0));
  }
  function cr(t, e, a, l) {
    ct = t;
    var n = 0;
    do {
      if ((Xl && (Ql = null), (Un = 0), (Xl = !1), 25 <= n)) throw Error(o(301));
      if (((n += 1), (Qt = zt = null), t.updateQueue != null)) {
        var i = t.updateQueue;
        ((i.lastEffect = null),
          (i.events = null),
          (i.stores = null),
          i.memoCache != null && (i.memoCache.index = 0));
      }
      ((U.H = Qr), (i = e(a, l)));
    } while (Xl);
    return i;
  }
  function uy() {
    var t = U.H,
      e = t.useState()[0];
    return (
      (e = typeof e.then == "function" ? Bn(e) : e),
      (t = t.useState()[0]),
      (zt !== null ? zt.memoizedState : null) !== t && (ct.flags |= 1024),
      e
    );
  }
  function kc() {
    var t = Ju !== 0;
    return ((Ju = 0), t);
  }
  function Wc(t, e, a) {
    ((e.updateQueue = t.updateQueue), (e.flags &= -2053), (t.lanes &= ~a));
  }
  function Fc(t) {
    if (Ku) {
      for (t = t.memoizedState; t !== null; ) {
        var e = t.queue;
        (e !== null && (e.pending = null), (t = t.next));
      }
      Ku = !1;
    }
    ((Ie = 0), (Qt = zt = ct = null), (Xl = !1), (Un = Ju = 0), (Ql = null));
  }
  function ae() {
    var t = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
    return (Qt === null ? (ct.memoizedState = Qt = t) : (Qt = Qt.next = t), Qt);
  }
  function Gt() {
    if (zt === null) {
      var t = ct.alternate;
      t = t !== null ? t.memoizedState : null;
    } else t = zt.next;
    var e = Qt === null ? ct.memoizedState : Qt.next;
    if (e !== null) ((Qt = e), (zt = t));
    else {
      if (t === null) throw ct.alternate === null ? Error(o(467)) : Error(o(310));
      ((zt = t),
        (t = {
          memoizedState: zt.memoizedState,
          baseState: zt.baseState,
          baseQueue: zt.baseQueue,
          queue: zt.queue,
          next: null,
        }),
        Qt === null ? (ct.memoizedState = Qt = t) : (Qt = Qt.next = t));
    }
    return Qt;
  }
  function ku() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function Bn(t) {
    var e = Un;
    return (
      (Un += 1),
      Ql === null && (Ql = []),
      (t = Pf(Ql, t, e)),
      (e = ct),
      (Qt === null ? e.memoizedState : Qt.next) === null &&
        ((e = e.alternate), (U.H = e === null || e.memoizedState === null ? Xr : ss)),
      t
    );
  }
  function Wu(t) {
    if (t !== null && typeof t == "object") {
      if (typeof t.then == "function") return Bn(t);
      if (t.$$typeof === X) return Pt(t);
    }
    throw Error(o(438, String(t)));
  }
  function Pc(t) {
    var e = null,
      a = ct.updateQueue;
    if ((a !== null && (e = a.memoCache), e == null)) {
      var l = ct.alternate;
      l !== null &&
        ((l = l.updateQueue),
        l !== null &&
          ((l = l.memoCache),
          l != null &&
            (e = {
              data: l.data.map(function (n) {
                return n.slice();
              }),
              index: 0,
            })));
    }
    if (
      (e == null && (e = { data: [], index: 0 }),
      a === null && ((a = ku()), (ct.updateQueue = a)),
      (a.memoCache = e),
      (a = e.data[e.index]),
      a === void 0)
    )
      for (a = e.data[e.index] = Array(t), l = 0; l < t; l++) a[l] = lt;
    return (e.index++, a);
  }
  function ta(t, e) {
    return typeof e == "function" ? e(t) : e;
  }
  function Fu(t) {
    var e = Gt();
    return $c(e, zt, t);
  }
  function $c(t, e, a) {
    var l = t.queue;
    if (l === null) throw Error(o(311));
    l.lastRenderedReducer = a;
    var n = t.baseQueue,
      i = l.pending;
    if (i !== null) {
      if (n !== null) {
        var r = n.next;
        ((n.next = i.next), (i.next = r));
      }
      ((e.baseQueue = n = i), (l.pending = null));
    }
    if (((i = t.baseState), n === null)) t.memoizedState = i;
    else {
      e = n.next;
      var h = (r = null),
        _ = null,
        O = e,
        B = !1;
      do {
        var q = O.lane & -536870913;
        if (q !== O.lane ? (vt & q) === q : (Ie & q) === q) {
          var x = O.revertLane;
          if (x === 0)
            (_ !== null &&
              (_ = _.next =
                {
                  lane: 0,
                  revertLane: 0,
                  gesture: null,
                  action: O.action,
                  hasEagerState: O.hasEagerState,
                  eagerState: O.eagerState,
                  next: null,
                }),
              q === jl && (B = !0));
          else if ((Ie & x) === x) {
            ((O = O.next), x === jl && (B = !0));
            continue;
          } else
            ((q = {
              lane: 0,
              revertLane: O.revertLane,
              gesture: null,
              action: O.action,
              hasEagerState: O.hasEagerState,
              eagerState: O.eagerState,
              next: null,
            }),
              _ === null ? ((h = _ = q), (r = i)) : (_ = _.next = q),
              (ct.lanes |= x),
              (Aa |= x));
          ((q = O.action), al && a(i, q), (i = O.hasEagerState ? O.eagerState : a(i, q)));
        } else
          ((x = {
            lane: q,
            revertLane: O.revertLane,
            gesture: O.gesture,
            action: O.action,
            hasEagerState: O.hasEagerState,
            eagerState: O.eagerState,
            next: null,
          }),
            _ === null ? ((h = _ = x), (r = i)) : (_ = _.next = x),
            (ct.lanes |= q),
            (Aa |= q));
        O = O.next;
      } while (O !== null && O !== e);
      if (
        (_ === null ? (r = i) : (_.next = h),
        !me(i, t.memoizedState) && ((Vt = !0), B && ((a = ql), a !== null)))
      )
        throw a;
      ((t.memoizedState = i), (t.baseState = r), (t.baseQueue = _), (l.lastRenderedState = i));
    }
    return (n === null && (l.lanes = 0), [t.memoizedState, l.dispatch]);
  }
  function Ic(t) {
    var e = Gt(),
      a = e.queue;
    if (a === null) throw Error(o(311));
    a.lastRenderedReducer = t;
    var l = a.dispatch,
      n = a.pending,
      i = e.memoizedState;
    if (n !== null) {
      a.pending = null;
      var r = (n = n.next);
      do ((i = t(i, r.action)), (r = r.next));
      while (r !== n);
      (me(i, e.memoizedState) || (Vt = !0),
        (e.memoizedState = i),
        e.baseQueue === null && (e.baseState = i),
        (a.lastRenderedState = i));
    }
    return [i, l];
  }
  function sr(t, e, a) {
    var l = ct,
      n = Gt(),
      i = gt;
    if (i) {
      if (a === void 0) throw Error(o(407));
      a = a();
    } else a = e();
    var r = !me((zt || n).memoizedState, a);
    if (
      (r && ((n.memoizedState = a), (Vt = !0)),
      (n = n.queue),
      as(rr.bind(null, l, n, t), [t]),
      n.getSnapshot !== e || r || (Qt !== null && Qt.memoizedState.tag & 1))
    ) {
      if (
        ((l.flags |= 2048),
        Vl(9, { destroy: void 0 }, fr.bind(null, l, n, a, e), null),
        Ct === null)
      )
        throw Error(o(349));
      i || (Ie & 127) !== 0 || or(l, e, a);
    }
    return a;
  }
  function or(t, e, a) {
    ((t.flags |= 16384),
      (t = { getSnapshot: e, value: a }),
      (e = ct.updateQueue),
      e === null
        ? ((e = ku()), (ct.updateQueue = e), (e.stores = [t]))
        : ((a = e.stores), a === null ? (e.stores = [t]) : a.push(t)));
  }
  function fr(t, e, a, l) {
    ((e.value = a), (e.getSnapshot = l), dr(e) && hr(t));
  }
  function rr(t, e, a) {
    return a(function () {
      dr(e) && hr(t);
    });
  }
  function dr(t) {
    var e = t.getSnapshot;
    t = t.value;
    try {
      var a = e();
      return !me(t, a);
    } catch {
      return !0;
    }
  }
  function hr(t) {
    var e = Ja(t, 2);
    e !== null && fe(e, t, 2);
  }
  function ts(t) {
    var e = ae();
    if (typeof t == "function") {
      var a = t;
      if (((t = a()), al)) {
        da(!0);
        try {
          a();
        } finally {
          da(!1);
        }
      }
    }
    return (
      (e.memoizedState = e.baseState = t),
      (e.queue = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: ta,
        lastRenderedState: t,
      }),
      e
    );
  }
  function mr(t, e, a, l) {
    return ((t.baseState = a), $c(t, zt, typeof l == "function" ? l : ta));
  }
  function iy(t, e, a, l, n) {
    if (Iu(t)) throw Error(o(485));
    if (((t = e.action), t !== null)) {
      var i = {
        payload: n,
        action: t,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function (r) {
          i.listeners.push(r);
        },
      };
      (U.T !== null ? a(!0) : (i.isTransition = !1),
        l(i),
        (a = e.pending),
        a === null
          ? ((i.next = e.pending = i), vr(e, i))
          : ((i.next = a.next), (e.pending = a.next = i)));
    }
  }
  function vr(t, e) {
    var a = e.action,
      l = e.payload,
      n = t.state;
    if (e.isTransition) {
      var i = U.T,
        r = {};
      U.T = r;
      try {
        var h = a(n, l),
          _ = U.S;
        (_ !== null && _(r, h), yr(t, e, h));
      } catch (O) {
        es(t, e, O);
      } finally {
        (i !== null && r.types !== null && (i.types = r.types), (U.T = i));
      }
    } else
      try {
        ((i = a(n, l)), yr(t, e, i));
      } catch (O) {
        es(t, e, O);
      }
  }
  function yr(t, e, a) {
    a !== null && typeof a == "object" && typeof a.then == "function"
      ? a.then(
          function (l) {
            pr(t, e, l);
          },
          function (l) {
            return es(t, e, l);
          },
        )
      : pr(t, e, a);
  }
  function pr(t, e, a) {
    ((e.status = "fulfilled"),
      (e.value = a),
      gr(e),
      (t.state = a),
      (e = t.pending),
      e !== null &&
        ((a = e.next), a === e ? (t.pending = null) : ((a = a.next), (e.next = a), vr(t, a))));
  }
  function es(t, e, a) {
    var l = t.pending;
    if (((t.pending = null), l !== null)) {
      l = l.next;
      do ((e.status = "rejected"), (e.reason = a), gr(e), (e = e.next));
      while (e !== l);
    }
    t.action = null;
  }
  function gr(t) {
    t = t.listeners;
    for (var e = 0; e < t.length; e++) (0, t[e])();
  }
  function Sr(t, e) {
    return e;
  }
  function br(t, e) {
    if (gt) {
      var a = Ct.formState;
      if (a !== null) {
        t: {
          var l = ct;
          if (gt) {
            if (Lt) {
              e: {
                for (var n = Lt, i = Oe; n.nodeType !== 8; ) {
                  if (!i) {
                    n = null;
                    break e;
                  }
                  if (((n = Ce(n.nextSibling)), n === null)) {
                    n = null;
                    break e;
                  }
                }
                ((i = n.data), (n = i === "F!" || i === "F" ? n : null));
              }
              if (n) {
                ((Lt = Ce(n.nextSibling)), (l = n.data === "F!"));
                break t;
              }
            }
            pa(l);
          }
          l = !1;
        }
        l && (e = a[0]);
      }
    }
    return (
      (a = ae()),
      (a.memoizedState = a.baseState = e),
      (l = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Sr,
        lastRenderedState: e,
      }),
      (a.queue = l),
      (a = wr.bind(null, ct, l)),
      (l.dispatch = a),
      (l = ts(!1)),
      (i = cs.bind(null, ct, !1, l.queue)),
      (l = ae()),
      (n = { state: e, dispatch: null, action: t, pending: null }),
      (l.queue = n),
      (a = iy.bind(null, ct, n, i, a)),
      (n.dispatch = a),
      (l.memoizedState = t),
      [e, a, !1]
    );
  }
  function _r(t) {
    var e = Gt();
    return Mr(e, zt, t);
  }
  function Mr(t, e, a) {
    if (
      ((e = $c(t, e, Sr)[0]),
      (t = Fu(ta)[0]),
      typeof e == "object" && e !== null && typeof e.then == "function")
    )
      try {
        var l = Bn(e);
      } catch (r) {
        throw r === wl ? Yu : r;
      }
    else l = e;
    e = Gt();
    var n = e.queue,
      i = n.dispatch;
    return (
      a !== e.memoizedState &&
        ((ct.flags |= 2048), Vl(9, { destroy: void 0 }, cy.bind(null, n, a), null)),
      [l, i, t]
    );
  }
  function cy(t, e) {
    t.action = e;
  }
  function Tr(t) {
    var e = Gt(),
      a = zt;
    if (a !== null) return Mr(e, a, t);
    (Gt(), (e = e.memoizedState), (a = Gt()));
    var l = a.queue.dispatch;
    return ((a.memoizedState = t), [e, l, !1]);
  }
  function Vl(t, e, a, l) {
    return (
      (t = { tag: t, create: a, deps: l, inst: e, next: null }),
      (e = ct.updateQueue),
      e === null && ((e = ku()), (ct.updateQueue = e)),
      (a = e.lastEffect),
      a === null
        ? (e.lastEffect = t.next = t)
        : ((l = a.next), (a.next = t), (t.next = l), (e.lastEffect = t)),
      t
    );
  }
  function Rr() {
    return Gt().memoizedState;
  }
  function Pu(t, e, a, l) {
    var n = ae();
    ((ct.flags |= t),
      (n.memoizedState = Vl(1 | e, { destroy: void 0 }, a, l === void 0 ? null : l)));
  }
  function $u(t, e, a, l) {
    var n = Gt();
    l = l === void 0 ? null : l;
    var i = n.memoizedState.inst;
    zt !== null && l !== null && Kc(l, zt.memoizedState.deps)
      ? (n.memoizedState = Vl(e, i, a, l))
      : ((ct.flags |= t), (n.memoizedState = Vl(1 | e, i, a, l)));
  }
  function Er(t, e) {
    Pu(8390656, 8, t, e);
  }
  function as(t, e) {
    $u(2048, 8, t, e);
  }
  function sy(t) {
    ct.flags |= 4;
    var e = ct.updateQueue;
    if (e === null) ((e = ku()), (ct.updateQueue = e), (e.events = [t]));
    else {
      var a = e.events;
      a === null ? (e.events = [t]) : a.push(t);
    }
  }
  function Ar(t) {
    var e = Gt().memoizedState;
    return (
      sy({ ref: e, nextImpl: t }),
      function () {
        if ((Tt & 2) !== 0) throw Error(o(440));
        return e.impl.apply(void 0, arguments);
      }
    );
  }
  function zr(t, e) {
    return $u(4, 2, t, e);
  }
  function Or(t, e) {
    return $u(4, 4, t, e);
  }
  function xr(t, e) {
    if (typeof e == "function") {
      t = t();
      var a = e(t);
      return function () {
        typeof a == "function" ? a() : e(null);
      };
    }
    if (e != null)
      return (
        (t = t()),
        (e.current = t),
        function () {
          e.current = null;
        }
      );
  }
  function Cr(t, e, a) {
    ((a = a != null ? a.concat([t]) : null), $u(4, 4, xr.bind(null, e, t), a));
  }
  function ls() {}
  function Dr(t, e) {
    var a = Gt();
    e = e === void 0 ? null : e;
    var l = a.memoizedState;
    return e !== null && Kc(e, l[1]) ? l[0] : ((a.memoizedState = [t, e]), t);
  }
  function Lr(t, e) {
    var a = Gt();
    e = e === void 0 ? null : e;
    var l = a.memoizedState;
    if (e !== null && Kc(e, l[1])) return l[0];
    if (((l = t()), al)) {
      da(!0);
      try {
        t();
      } finally {
        da(!1);
      }
    }
    return ((a.memoizedState = [l, e]), l);
  }
  function ns(t, e, a) {
    return a === void 0 || ((Ie & 1073741824) !== 0 && (vt & 261930) === 0)
      ? (t.memoizedState = e)
      : ((t.memoizedState = a), (t = Ud()), (ct.lanes |= t), (Aa |= t), a);
  }
  function Ur(t, e, a, l) {
    return me(a, e)
      ? a
      : Gl.current !== null
        ? ((t = ns(t, a, l)), me(t, e) || (Vt = !0), t)
        : (Ie & 42) === 0 || ((Ie & 1073741824) !== 0 && (vt & 261930) === 0)
          ? ((Vt = !0), (t.memoizedState = a))
          : ((t = Ud()), (ct.lanes |= t), (Aa |= t), e);
  }
  function Br(t, e, a, l, n) {
    var i = G.p;
    G.p = i !== 0 && 8 > i ? i : 8;
    var r = U.T,
      h = {};
    ((U.T = h), cs(t, !1, e, a));
    try {
      var _ = n(),
        O = U.S;
      if (
        (O !== null && O(h, _), _ !== null && typeof _ == "object" && typeof _.then == "function")
      ) {
        var B = ly(_, l);
        Nn(t, e, B, be(t));
      } else Nn(t, e, l, be(t));
    } catch (q) {
      Nn(t, e, { then: function () {}, status: "rejected", reason: q }, be());
    } finally {
      ((G.p = i), r !== null && h.types !== null && (r.types = h.types), (U.T = r));
    }
  }
  function oy() {}
  function us(t, e, a, l) {
    if (t.tag !== 5) throw Error(o(476));
    var n = Nr(t).queue;
    Br(
      t,
      n,
      e,
      et,
      a === null
        ? oy
        : function () {
            return (Hr(t), a(l));
          },
    );
  }
  function Nr(t) {
    var e = t.memoizedState;
    if (e !== null) return e;
    e = {
      memoizedState: et,
      baseState: et,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: ta,
        lastRenderedState: et,
      },
      next: null,
    };
    var a = {};
    return (
      (e.next = {
        memoizedState: a,
        baseState: a,
        baseQueue: null,
        queue: {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: ta,
          lastRenderedState: a,
        },
        next: null,
      }),
      (t.memoizedState = e),
      (t = t.alternate),
      t !== null && (t.memoizedState = e),
      e
    );
  }
  function Hr(t) {
    var e = Nr(t);
    (e.next === null && (e = t.alternate.memoizedState), Nn(t, e.next.queue, {}, be()));
  }
  function is() {
    return Pt($n);
  }
  function jr() {
    return Gt().memoizedState;
  }
  function qr() {
    return Gt().memoizedState;
  }
  function fy(t) {
    for (var e = t.return; e !== null; ) {
      switch (e.tag) {
        case 24:
        case 3:
          var a = be();
          t = ba(a);
          var l = _a(e, t, a);
          (l !== null && (fe(l, e, a), Cn(l, e, a)), (e = { cache: Nc() }), (t.payload = e));
          return;
      }
      e = e.return;
    }
  }
  function ry(t, e, a) {
    var l = be();
    ((a = {
      lane: l,
      revertLane: 0,
      gesture: null,
      action: a,
      hasEagerState: !1,
      eagerState: null,
      next: null,
    }),
      Iu(t) ? Yr(e, a) : ((a = Rc(t, e, a, l)), a !== null && (fe(a, t, l), Gr(a, e, l))));
  }
  function wr(t, e, a) {
    var l = be();
    Nn(t, e, a, l);
  }
  function Nn(t, e, a, l) {
    var n = {
      lane: l,
      revertLane: 0,
      gesture: null,
      action: a,
      hasEagerState: !1,
      eagerState: null,
      next: null,
    };
    if (Iu(t)) Yr(e, n);
    else {
      var i = t.alternate;
      if (
        t.lanes === 0 &&
        (i === null || i.lanes === 0) &&
        ((i = e.lastRenderedReducer), i !== null)
      )
        try {
          var r = e.lastRenderedState,
            h = i(r, a);
          if (((n.hasEagerState = !0), (n.eagerState = h), me(h, r)))
            return (Uu(t, e, n, 0), Ct === null && Lu(), !1);
        } catch {}
      if (((a = Rc(t, e, n, l)), a !== null)) return (fe(a, t, l), Gr(a, e, l), !0);
    }
    return !1;
  }
  function cs(t, e, a, l) {
    if (
      ((l = {
        lane: 2,
        revertLane: ws(),
        gesture: null,
        action: l,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      }),
      Iu(t))
    ) {
      if (e) throw Error(o(479));
    } else ((e = Rc(t, a, l, 2)), e !== null && fe(e, t, 2));
  }
  function Iu(t) {
    var e = t.alternate;
    return t === ct || (e !== null && e === ct);
  }
  function Yr(t, e) {
    Xl = Ku = !0;
    var a = t.pending;
    (a === null ? (e.next = e) : ((e.next = a.next), (a.next = e)), (t.pending = e));
  }
  function Gr(t, e, a) {
    if ((a & 4194048) !== 0) {
      var l = e.lanes;
      ((l &= t.pendingLanes), (a |= l), (e.lanes = a), Zo(t, a));
    }
  }
  var Hn = {
    readContext: Pt,
    use: Wu,
    useCallback: jt,
    useContext: jt,
    useEffect: jt,
    useImperativeHandle: jt,
    useLayoutEffect: jt,
    useInsertionEffect: jt,
    useMemo: jt,
    useReducer: jt,
    useRef: jt,
    useState: jt,
    useDebugValue: jt,
    useDeferredValue: jt,
    useTransition: jt,
    useSyncExternalStore: jt,
    useId: jt,
    useHostTransitionStatus: jt,
    useFormState: jt,
    useActionState: jt,
    useOptimistic: jt,
    useMemoCache: jt,
    useCacheRefresh: jt,
  };
  Hn.useEffectEvent = jt;
  var Xr = {
      readContext: Pt,
      use: Wu,
      useCallback: function (t, e) {
        return ((ae().memoizedState = [t, e === void 0 ? null : e]), t);
      },
      useContext: Pt,
      useEffect: Er,
      useImperativeHandle: function (t, e, a) {
        ((a = a != null ? a.concat([t]) : null), Pu(4194308, 4, xr.bind(null, e, t), a));
      },
      useLayoutEffect: function (t, e) {
        return Pu(4194308, 4, t, e);
      },
      useInsertionEffect: function (t, e) {
        Pu(4, 2, t, e);
      },
      useMemo: function (t, e) {
        var a = ae();
        e = e === void 0 ? null : e;
        var l = t();
        if (al) {
          da(!0);
          try {
            t();
          } finally {
            da(!1);
          }
        }
        return ((a.memoizedState = [l, e]), l);
      },
      useReducer: function (t, e, a) {
        var l = ae();
        if (a !== void 0) {
          var n = a(e);
          if (al) {
            da(!0);
            try {
              a(e);
            } finally {
              da(!1);
            }
          }
        } else n = e;
        return (
          (l.memoizedState = l.baseState = n),
          (t = {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: t,
            lastRenderedState: n,
          }),
          (l.queue = t),
          (t = t.dispatch = ry.bind(null, ct, t)),
          [l.memoizedState, t]
        );
      },
      useRef: function (t) {
        var e = ae();
        return ((t = { current: t }), (e.memoizedState = t));
      },
      useState: function (t) {
        t = ts(t);
        var e = t.queue,
          a = wr.bind(null, ct, e);
        return ((e.dispatch = a), [t.memoizedState, a]);
      },
      useDebugValue: ls,
      useDeferredValue: function (t, e) {
        var a = ae();
        return ns(a, t, e);
      },
      useTransition: function () {
        var t = ts(!1);
        return ((t = Br.bind(null, ct, t.queue, !0, !1)), (ae().memoizedState = t), [!1, t]);
      },
      useSyncExternalStore: function (t, e, a) {
        var l = ct,
          n = ae();
        if (gt) {
          if (a === void 0) throw Error(o(407));
          a = a();
        } else {
          if (((a = e()), Ct === null)) throw Error(o(349));
          (vt & 127) !== 0 || or(l, e, a);
        }
        n.memoizedState = a;
        var i = { value: a, getSnapshot: e };
        return (
          (n.queue = i),
          Er(rr.bind(null, l, i, t), [t]),
          (l.flags |= 2048),
          Vl(9, { destroy: void 0 }, fr.bind(null, l, i, a, e), null),
          a
        );
      },
      useId: function () {
        var t = ae(),
          e = Ct.identifierPrefix;
        if (gt) {
          var a = Ye,
            l = we;
          ((a = (l & ~(1 << (32 - he(l) - 1))).toString(32) + a),
            (e = "_" + e + "R_" + a),
            (a = Ju++),
            0 < a && (e += "H" + a.toString(32)),
            (e += "_"));
        } else ((a = ny++), (e = "_" + e + "r_" + a.toString(32) + "_"));
        return (t.memoizedState = e);
      },
      useHostTransitionStatus: is,
      useFormState: br,
      useActionState: br,
      useOptimistic: function (t) {
        var e = ae();
        e.memoizedState = e.baseState = t;
        var a = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: null,
          lastRenderedState: null,
        };
        return ((e.queue = a), (e = cs.bind(null, ct, !0, a)), (a.dispatch = e), [t, e]);
      },
      useMemoCache: Pc,
      useCacheRefresh: function () {
        return (ae().memoizedState = fy.bind(null, ct));
      },
      useEffectEvent: function (t) {
        var e = ae(),
          a = { impl: t };
        return (
          (e.memoizedState = a),
          function () {
            if ((Tt & 2) !== 0) throw Error(o(440));
            return a.impl.apply(void 0, arguments);
          }
        );
      },
    },
    ss = {
      readContext: Pt,
      use: Wu,
      useCallback: Dr,
      useContext: Pt,
      useEffect: as,
      useImperativeHandle: Cr,
      useInsertionEffect: zr,
      useLayoutEffect: Or,
      useMemo: Lr,
      useReducer: Fu,
      useRef: Rr,
      useState: function () {
        return Fu(ta);
      },
      useDebugValue: ls,
      useDeferredValue: function (t, e) {
        var a = Gt();
        return Ur(a, zt.memoizedState, t, e);
      },
      useTransition: function () {
        var t = Fu(ta)[0],
          e = Gt().memoizedState;
        return [typeof t == "boolean" ? t : Bn(t), e];
      },
      useSyncExternalStore: sr,
      useId: jr,
      useHostTransitionStatus: is,
      useFormState: _r,
      useActionState: _r,
      useOptimistic: function (t, e) {
        var a = Gt();
        return mr(a, zt, t, e);
      },
      useMemoCache: Pc,
      useCacheRefresh: qr,
    };
  ss.useEffectEvent = Ar;
  var Qr = {
    readContext: Pt,
    use: Wu,
    useCallback: Dr,
    useContext: Pt,
    useEffect: as,
    useImperativeHandle: Cr,
    useInsertionEffect: zr,
    useLayoutEffect: Or,
    useMemo: Lr,
    useReducer: Ic,
    useRef: Rr,
    useState: function () {
      return Ic(ta);
    },
    useDebugValue: ls,
    useDeferredValue: function (t, e) {
      var a = Gt();
      return zt === null ? ns(a, t, e) : Ur(a, zt.memoizedState, t, e);
    },
    useTransition: function () {
      var t = Ic(ta)[0],
        e = Gt().memoizedState;
      return [typeof t == "boolean" ? t : Bn(t), e];
    },
    useSyncExternalStore: sr,
    useId: jr,
    useHostTransitionStatus: is,
    useFormState: Tr,
    useActionState: Tr,
    useOptimistic: function (t, e) {
      var a = Gt();
      return zt !== null ? mr(a, zt, t, e) : ((a.baseState = t), [t, a.queue.dispatch]);
    },
    useMemoCache: Pc,
    useCacheRefresh: qr,
  };
  Qr.useEffectEvent = Ar;
  function os(t, e, a, l) {
    ((e = t.memoizedState),
      (a = a(l, e)),
      (a = a == null ? e : g({}, e, a)),
      (t.memoizedState = a),
      t.lanes === 0 && (t.updateQueue.baseState = a));
  }
  var fs = {
    enqueueSetState: function (t, e, a) {
      t = t._reactInternals;
      var l = be(),
        n = ba(l);
      ((n.payload = e),
        a != null && (n.callback = a),
        (e = _a(t, n, l)),
        e !== null && (fe(e, t, l), Cn(e, t, l)));
    },
    enqueueReplaceState: function (t, e, a) {
      t = t._reactInternals;
      var l = be(),
        n = ba(l);
      ((n.tag = 1),
        (n.payload = e),
        a != null && (n.callback = a),
        (e = _a(t, n, l)),
        e !== null && (fe(e, t, l), Cn(e, t, l)));
    },
    enqueueForceUpdate: function (t, e) {
      t = t._reactInternals;
      var a = be(),
        l = ba(a);
      ((l.tag = 2),
        e != null && (l.callback = e),
        (e = _a(t, l, a)),
        e !== null && (fe(e, t, a), Cn(e, t, a)));
    },
  };
  function Vr(t, e, a, l, n, i, r) {
    return (
      (t = t.stateNode),
      typeof t.shouldComponentUpdate == "function"
        ? t.shouldComponentUpdate(l, i, r)
        : e.prototype && e.prototype.isPureReactComponent
          ? !Mn(a, l) || !Mn(n, i)
          : !0
    );
  }
  function Zr(t, e, a, l) {
    ((t = e.state),
      typeof e.componentWillReceiveProps == "function" && e.componentWillReceiveProps(a, l),
      typeof e.UNSAFE_componentWillReceiveProps == "function" &&
        e.UNSAFE_componentWillReceiveProps(a, l),
      e.state !== t && fs.enqueueReplaceState(e, e.state, null));
  }
  function ll(t, e) {
    var a = e;
    if ("ref" in e) {
      a = {};
      for (var l in e) l !== "ref" && (a[l] = e[l]);
    }
    if ((t = t.defaultProps)) {
      a === e && (a = g({}, a));
      for (var n in t) a[n] === void 0 && (a[n] = t[n]);
    }
    return a;
  }
  function Kr(t) {
    Du(t);
  }
  function Jr(t) {
    console.error(t);
  }
  function kr(t) {
    Du(t);
  }
  function ti(t, e) {
    try {
      var a = t.onUncaughtError;
      a(e.value, { componentStack: e.stack });
    } catch (l) {
      setTimeout(function () {
        throw l;
      });
    }
  }
  function Wr(t, e, a) {
    try {
      var l = t.onCaughtError;
      l(a.value, { componentStack: a.stack, errorBoundary: e.tag === 1 ? e.stateNode : null });
    } catch (n) {
      setTimeout(function () {
        throw n;
      });
    }
  }
  function rs(t, e, a) {
    return (
      (a = ba(a)),
      (a.tag = 3),
      (a.payload = { element: null }),
      (a.callback = function () {
        ti(t, e);
      }),
      a
    );
  }
  function Fr(t) {
    return ((t = ba(t)), (t.tag = 3), t);
  }
  function Pr(t, e, a, l) {
    var n = a.type.getDerivedStateFromError;
    if (typeof n == "function") {
      var i = l.value;
      ((t.payload = function () {
        return n(i);
      }),
        (t.callback = function () {
          Wr(e, a, l);
        }));
    }
    var r = a.stateNode;
    r !== null &&
      typeof r.componentDidCatch == "function" &&
      (t.callback = function () {
        (Wr(e, a, l),
          typeof n != "function" && (za === null ? (za = new Set([this])) : za.add(this)));
        var h = l.stack;
        this.componentDidCatch(l.value, { componentStack: h !== null ? h : "" });
      });
  }
  function dy(t, e, a, l, n) {
    if (((a.flags |= 32768), l !== null && typeof l == "object" && typeof l.then == "function")) {
      if (((e = a.alternate), e !== null && Hl(e, a, n, !0), (a = ye.current), a !== null)) {
        switch (a.tag) {
          case 31:
          case 13:
            return (
              xe === null ? di() : a.alternate === null && qt === 0 && (qt = 3),
              (a.flags &= -257),
              (a.flags |= 65536),
              (a.lanes = n),
              l === Gu
                ? (a.flags |= 16384)
                : ((e = a.updateQueue),
                  e === null ? (a.updateQueue = new Set([l])) : e.add(l),
                  Hs(t, l, n)),
              !1
            );
          case 22:
            return (
              (a.flags |= 65536),
              l === Gu
                ? (a.flags |= 16384)
                : ((e = a.updateQueue),
                  e === null
                    ? ((e = { transitions: null, markerInstances: null, retryQueue: new Set([l]) }),
                      (a.updateQueue = e))
                    : ((a = e.retryQueue), a === null ? (e.retryQueue = new Set([l])) : a.add(l)),
                  Hs(t, l, n)),
              !1
            );
        }
        throw Error(o(435, a.tag));
      }
      return (Hs(t, l, n), di(), !1);
    }
    if (gt)
      return (
        (e = ye.current),
        e !== null
          ? ((e.flags & 65536) === 0 && (e.flags |= 256),
            (e.flags |= 65536),
            (e.lanes = n),
            l !== Cc && ((t = Error(o(422), { cause: l })), En(Ee(t, a))))
          : (l !== Cc && ((e = Error(o(423), { cause: l })), En(Ee(e, a))),
            (t = t.current.alternate),
            (t.flags |= 65536),
            (n &= -n),
            (t.lanes |= n),
            (l = Ee(l, a)),
            (n = rs(t.stateNode, l, n)),
            Gc(t, n),
            qt !== 4 && (qt = 2)),
        !1
      );
    var i = Error(o(520), { cause: l });
    if (((i = Ee(i, a)), Vn === null ? (Vn = [i]) : Vn.push(i), qt !== 4 && (qt = 2), e === null))
      return !0;
    ((l = Ee(l, a)), (a = e));
    do {
      switch (a.tag) {
        case 3:
          return (
            (a.flags |= 65536),
            (t = n & -n),
            (a.lanes |= t),
            (t = rs(a.stateNode, l, t)),
            Gc(a, t),
            !1
          );
        case 1:
          if (
            ((e = a.type),
            (i = a.stateNode),
            (a.flags & 128) === 0 &&
              (typeof e.getDerivedStateFromError == "function" ||
                (i !== null &&
                  typeof i.componentDidCatch == "function" &&
                  (za === null || !za.has(i)))))
          )
            return (
              (a.flags |= 65536),
              (n &= -n),
              (a.lanes |= n),
              (n = Fr(n)),
              Pr(n, t, a, l),
              Gc(a, n),
              !1
            );
      }
      a = a.return;
    } while (a !== null);
    return !1;
  }
  var ds = Error(o(461)),
    Vt = !1;
  function $t(t, e, a, l) {
    e.child = t === null ? er(e, null, a, l) : el(e, t.child, a, l);
  }
  function $r(t, e, a, l, n) {
    a = a.render;
    var i = e.ref;
    if ("ref" in l) {
      var r = {};
      for (var h in l) h !== "ref" && (r[h] = l[h]);
    } else r = l;
    return (
      Pa(e),
      (l = Jc(t, e, a, r, i, n)),
      (h = kc()),
      t !== null && !Vt
        ? (Wc(t, e, n), ea(t, e, n))
        : (gt && h && Oc(e), (e.flags |= 1), $t(t, e, l, n), e.child)
    );
  }
  function Ir(t, e, a, l, n) {
    if (t === null) {
      var i = a.type;
      return typeof i == "function" && !Ec(i) && i.defaultProps === void 0 && a.compare === null
        ? ((e.tag = 15), (e.type = i), td(t, e, i, l, n))
        : ((t = Nu(a.type, null, l, e, e.mode, n)), (t.ref = e.ref), (t.return = e), (e.child = t));
    }
    if (((i = t.child), !bs(t, n))) {
      var r = i.memoizedProps;
      if (((a = a.compare), (a = a !== null ? a : Mn), a(r, l) && t.ref === e.ref))
        return ea(t, e, n);
    }
    return ((e.flags |= 1), (t = We(i, l)), (t.ref = e.ref), (t.return = e), (e.child = t));
  }
  function td(t, e, a, l, n) {
    if (t !== null) {
      var i = t.memoizedProps;
      if (Mn(i, l) && t.ref === e.ref)
        if (((Vt = !1), (e.pendingProps = l = i), bs(t, n))) (t.flags & 131072) !== 0 && (Vt = !0);
        else return ((e.lanes = t.lanes), ea(t, e, n));
    }
    return hs(t, e, a, l, n);
  }
  function ed(t, e, a, l) {
    var n = l.children,
      i = t !== null ? t.memoizedState : null;
    if (
      (t === null &&
        e.stateNode === null &&
        (e.stateNode = {
          _visibility: 1,
          _pendingMarkers: null,
          _retryCache: null,
          _transitions: null,
        }),
      l.mode === "hidden")
    ) {
      if ((e.flags & 128) !== 0) {
        if (((i = i !== null ? i.baseLanes | a : a), t !== null)) {
          for (l = e.child = t.child, n = 0; l !== null; )
            ((n = n | l.lanes | l.childLanes), (l = l.sibling));
          l = n & ~i;
        } else ((l = 0), (e.child = null));
        return ad(t, e, i, a, l);
      }
      if ((a & 536870912) !== 0)
        ((e.memoizedState = { baseLanes: 0, cachePool: null }),
          t !== null && wu(e, i !== null ? i.cachePool : null),
          i !== null ? nr(e, i) : Qc(),
          ur(e));
      else return ((l = e.lanes = 536870912), ad(t, e, i !== null ? i.baseLanes | a : a, a, l));
    } else
      i !== null
        ? (wu(e, i.cachePool), nr(e, i), Ta(), (e.memoizedState = null))
        : (t !== null && wu(e, null), Qc(), Ta());
    return ($t(t, e, n, a), e.child);
  }
  function jn(t, e) {
    return (
      (t !== null && t.tag === 22) ||
        e.stateNode !== null ||
        (e.stateNode = {
          _visibility: 1,
          _pendingMarkers: null,
          _retryCache: null,
          _transitions: null,
        }),
      e.sibling
    );
  }
  function ad(t, e, a, l, n) {
    var i = jc();
    return (
      (i = i === null ? null : { parent: Xt._currentValue, pool: i }),
      (e.memoizedState = { baseLanes: a, cachePool: i }),
      t !== null && wu(e, null),
      Qc(),
      ur(e),
      t !== null && Hl(t, e, l, !0),
      (e.childLanes = n),
      null
    );
  }
  function ei(t, e) {
    return (
      (e = li({ mode: e.mode, children: e.children }, t.mode)),
      (e.ref = t.ref),
      (t.child = e),
      (e.return = t),
      e
    );
  }
  function ld(t, e, a) {
    return (
      el(e, t.child, null, a),
      (t = ei(e, e.pendingProps)),
      (t.flags |= 2),
      pe(e),
      (e.memoizedState = null),
      t
    );
  }
  function hy(t, e, a) {
    var l = e.pendingProps,
      n = (e.flags & 128) !== 0;
    if (((e.flags &= -129), t === null)) {
      if (gt) {
        if (l.mode === "hidden") return ((t = ei(e, l)), (e.lanes = 536870912), jn(null, t));
        if (
          (Zc(e),
          (t = Lt)
            ? ((t = vh(t, Oe)),
              (t = t !== null && t.data === "&" ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: va !== null ? { id: we, overflow: Ye } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (a = Yf(t)),
                (a.return = e),
                (e.child = a),
                (Ft = e),
                (Lt = null)))
            : (t = null),
          t === null)
        )
          throw pa(e);
        return ((e.lanes = 536870912), null);
      }
      return ei(e, l);
    }
    var i = t.memoizedState;
    if (i !== null) {
      var r = i.dehydrated;
      if ((Zc(e), n))
        if (e.flags & 256) ((e.flags &= -257), (e = ld(t, e, a)));
        else if (e.memoizedState !== null) ((e.child = t.child), (e.flags |= 128), (e = null));
        else throw Error(o(558));
      else if ((Vt || Hl(t, e, a, !1), (n = (a & t.childLanes) !== 0), Vt || n)) {
        if (((l = Ct), l !== null && ((r = Ko(l, a)), r !== 0 && r !== i.retryLane)))
          throw ((i.retryLane = r), Ja(t, r), fe(l, t, r), ds);
        (di(), (e = ld(t, e, a)));
      } else
        ((t = i.treeContext),
          (Lt = Ce(r.nextSibling)),
          (Ft = e),
          (gt = !0),
          (ya = null),
          (Oe = !1),
          t !== null && Qf(e, t),
          (e = ei(e, l)),
          (e.flags |= 4096));
      return e;
    }
    return (
      (t = We(t.child, { mode: l.mode, children: l.children })),
      (t.ref = e.ref),
      (e.child = t),
      (t.return = e),
      t
    );
  }
  function ai(t, e) {
    var a = e.ref;
    if (a === null) t !== null && t.ref !== null && (e.flags |= 4194816);
    else {
      if (typeof a != "function" && typeof a != "object") throw Error(o(284));
      (t === null || t.ref !== a) && (e.flags |= 4194816);
    }
  }
  function hs(t, e, a, l, n) {
    return (
      Pa(e),
      (a = Jc(t, e, a, l, void 0, n)),
      (l = kc()),
      t !== null && !Vt
        ? (Wc(t, e, n), ea(t, e, n))
        : (gt && l && Oc(e), (e.flags |= 1), $t(t, e, a, n), e.child)
    );
  }
  function nd(t, e, a, l, n, i) {
    return (
      Pa(e),
      (e.updateQueue = null),
      (a = cr(e, l, a, n)),
      ir(t),
      (l = kc()),
      t !== null && !Vt
        ? (Wc(t, e, i), ea(t, e, i))
        : (gt && l && Oc(e), (e.flags |= 1), $t(t, e, a, i), e.child)
    );
  }
  function ud(t, e, a, l, n) {
    if ((Pa(e), e.stateNode === null)) {
      var i = Ll,
        r = a.contextType;
      (typeof r == "object" && r !== null && (i = Pt(r)),
        (i = new a(l, i)),
        (e.memoizedState = i.state !== null && i.state !== void 0 ? i.state : null),
        (i.updater = fs),
        (e.stateNode = i),
        (i._reactInternals = e),
        (i = e.stateNode),
        (i.props = l),
        (i.state = e.memoizedState),
        (i.refs = {}),
        wc(e),
        (r = a.contextType),
        (i.context = typeof r == "object" && r !== null ? Pt(r) : Ll),
        (i.state = e.memoizedState),
        (r = a.getDerivedStateFromProps),
        typeof r == "function" && (os(e, a, r, l), (i.state = e.memoizedState)),
        typeof a.getDerivedStateFromProps == "function" ||
          typeof i.getSnapshotBeforeUpdate == "function" ||
          (typeof i.UNSAFE_componentWillMount != "function" &&
            typeof i.componentWillMount != "function") ||
          ((r = i.state),
          typeof i.componentWillMount == "function" && i.componentWillMount(),
          typeof i.UNSAFE_componentWillMount == "function" && i.UNSAFE_componentWillMount(),
          r !== i.state && fs.enqueueReplaceState(i, i.state, null),
          Ln(e, l, i, n),
          Dn(),
          (i.state = e.memoizedState)),
        typeof i.componentDidMount == "function" && (e.flags |= 4194308),
        (l = !0));
    } else if (t === null) {
      i = e.stateNode;
      var h = e.memoizedProps,
        _ = ll(a, h);
      i.props = _;
      var O = i.context,
        B = a.contextType;
      ((r = Ll), typeof B == "object" && B !== null && (r = Pt(B)));
      var q = a.getDerivedStateFromProps;
      ((B = typeof q == "function" || typeof i.getSnapshotBeforeUpdate == "function"),
        (h = e.pendingProps !== h),
        B ||
          (typeof i.UNSAFE_componentWillReceiveProps != "function" &&
            typeof i.componentWillReceiveProps != "function") ||
          ((h || O !== r) && Zr(e, i, l, r)),
        (Sa = !1));
      var x = e.memoizedState;
      ((i.state = x),
        Ln(e, l, i, n),
        Dn(),
        (O = e.memoizedState),
        h || x !== O || Sa
          ? (typeof q == "function" && (os(e, a, q, l), (O = e.memoizedState)),
            (_ = Sa || Vr(e, a, _, l, x, O, r))
              ? (B ||
                  (typeof i.UNSAFE_componentWillMount != "function" &&
                    typeof i.componentWillMount != "function") ||
                  (typeof i.componentWillMount == "function" && i.componentWillMount(),
                  typeof i.UNSAFE_componentWillMount == "function" &&
                    i.UNSAFE_componentWillMount()),
                typeof i.componentDidMount == "function" && (e.flags |= 4194308))
              : (typeof i.componentDidMount == "function" && (e.flags |= 4194308),
                (e.memoizedProps = l),
                (e.memoizedState = O)),
            (i.props = l),
            (i.state = O),
            (i.context = r),
            (l = _))
          : (typeof i.componentDidMount == "function" && (e.flags |= 4194308), (l = !1)));
    } else {
      ((i = e.stateNode),
        Yc(t, e),
        (r = e.memoizedProps),
        (B = ll(a, r)),
        (i.props = B),
        (q = e.pendingProps),
        (x = i.context),
        (O = a.contextType),
        (_ = Ll),
        typeof O == "object" && O !== null && (_ = Pt(O)),
        (h = a.getDerivedStateFromProps),
        (O = typeof h == "function" || typeof i.getSnapshotBeforeUpdate == "function") ||
          (typeof i.UNSAFE_componentWillReceiveProps != "function" &&
            typeof i.componentWillReceiveProps != "function") ||
          ((r !== q || x !== _) && Zr(e, i, l, _)),
        (Sa = !1),
        (x = e.memoizedState),
        (i.state = x),
        Ln(e, l, i, n),
        Dn());
      var C = e.memoizedState;
      r !== q || x !== C || Sa || (t !== null && t.dependencies !== null && ju(t.dependencies))
        ? (typeof h == "function" && (os(e, a, h, l), (C = e.memoizedState)),
          (B =
            Sa ||
            Vr(e, a, B, l, x, C, _) ||
            (t !== null && t.dependencies !== null && ju(t.dependencies)))
            ? (O ||
                (typeof i.UNSAFE_componentWillUpdate != "function" &&
                  typeof i.componentWillUpdate != "function") ||
                (typeof i.componentWillUpdate == "function" && i.componentWillUpdate(l, C, _),
                typeof i.UNSAFE_componentWillUpdate == "function" &&
                  i.UNSAFE_componentWillUpdate(l, C, _)),
              typeof i.componentDidUpdate == "function" && (e.flags |= 4),
              typeof i.getSnapshotBeforeUpdate == "function" && (e.flags |= 1024))
            : (typeof i.componentDidUpdate != "function" ||
                (r === t.memoizedProps && x === t.memoizedState) ||
                (e.flags |= 4),
              typeof i.getSnapshotBeforeUpdate != "function" ||
                (r === t.memoizedProps && x === t.memoizedState) ||
                (e.flags |= 1024),
              (e.memoizedProps = l),
              (e.memoizedState = C)),
          (i.props = l),
          (i.state = C),
          (i.context = _),
          (l = B))
        : (typeof i.componentDidUpdate != "function" ||
            (r === t.memoizedProps && x === t.memoizedState) ||
            (e.flags |= 4),
          typeof i.getSnapshotBeforeUpdate != "function" ||
            (r === t.memoizedProps && x === t.memoizedState) ||
            (e.flags |= 1024),
          (l = !1));
    }
    return (
      (i = l),
      ai(t, e),
      (l = (e.flags & 128) !== 0),
      i || l
        ? ((i = e.stateNode),
          (a = l && typeof a.getDerivedStateFromError != "function" ? null : i.render()),
          (e.flags |= 1),
          t !== null && l
            ? ((e.child = el(e, t.child, null, n)), (e.child = el(e, null, a, n)))
            : $t(t, e, a, n),
          (e.memoizedState = i.state),
          (t = e.child))
        : (t = ea(t, e, n)),
      t
    );
  }
  function id(t, e, a, l) {
    return (Wa(), (e.flags |= 256), $t(t, e, a, l), e.child);
  }
  var ms = { dehydrated: null, treeContext: null, retryLane: 0, hydrationErrors: null };
  function vs(t) {
    return { baseLanes: t, cachePool: Wf() };
  }
  function ys(t, e, a) {
    return ((t = t !== null ? t.childLanes & ~a : 0), e && (t |= Se), t);
  }
  function cd(t, e, a) {
    var l = e.pendingProps,
      n = !1,
      i = (e.flags & 128) !== 0,
      r;
    if (
      ((r = i) || (r = t !== null && t.memoizedState === null ? !1 : (Yt.current & 2) !== 0),
      r && ((n = !0), (e.flags &= -129)),
      (r = (e.flags & 32) !== 0),
      (e.flags &= -33),
      t === null)
    ) {
      if (gt) {
        if (
          (n ? Ma(e) : Ta(),
          (t = Lt)
            ? ((t = vh(t, Oe)),
              (t = t !== null && t.data !== "&" ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: va !== null ? { id: we, overflow: Ye } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (a = Yf(t)),
                (a.return = e),
                (e.child = a),
                (Ft = e),
                (Lt = null)))
            : (t = null),
          t === null)
        )
          throw pa(e);
        return ($s(t) ? (e.lanes = 32) : (e.lanes = 536870912), null);
      }
      var h = l.children;
      return (
        (l = l.fallback),
        n
          ? (Ta(),
            (n = e.mode),
            (h = li({ mode: "hidden", children: h }, n)),
            (l = ka(l, n, a, null)),
            (h.return = e),
            (l.return = e),
            (h.sibling = l),
            (e.child = h),
            (l = e.child),
            (l.memoizedState = vs(a)),
            (l.childLanes = ys(t, r, a)),
            (e.memoizedState = ms),
            jn(null, l))
          : (Ma(e), ps(e, h))
      );
    }
    var _ = t.memoizedState;
    if (_ !== null && ((h = _.dehydrated), h !== null)) {
      if (i)
        e.flags & 256
          ? (Ma(e), (e.flags &= -257), (e = gs(t, e, a)))
          : e.memoizedState !== null
            ? (Ta(), (e.child = t.child), (e.flags |= 128), (e = null))
            : (Ta(),
              (h = l.fallback),
              (n = e.mode),
              (l = li({ mode: "visible", children: l.children }, n)),
              (h = ka(h, n, a, null)),
              (h.flags |= 2),
              (l.return = e),
              (h.return = e),
              (l.sibling = h),
              (e.child = l),
              el(e, t.child, null, a),
              (l = e.child),
              (l.memoizedState = vs(a)),
              (l.childLanes = ys(t, r, a)),
              (e.memoizedState = ms),
              (e = jn(null, l)));
      else if ((Ma(e), $s(h))) {
        if (((r = h.nextSibling && h.nextSibling.dataset), r)) var O = r.dgst;
        ((r = O),
          (l = Error(o(419))),
          (l.stack = ""),
          (l.digest = r),
          En({ value: l, source: null, stack: null }),
          (e = gs(t, e, a)));
      } else if ((Vt || Hl(t, e, a, !1), (r = (a & t.childLanes) !== 0), Vt || r)) {
        if (((r = Ct), r !== null && ((l = Ko(r, a)), l !== 0 && l !== _.retryLane)))
          throw ((_.retryLane = l), Ja(t, l), fe(r, t, l), ds);
        (Ps(h) || di(), (e = gs(t, e, a)));
      } else
        Ps(h)
          ? ((e.flags |= 192), (e.child = t.child), (e = null))
          : ((t = _.treeContext),
            (Lt = Ce(h.nextSibling)),
            (Ft = e),
            (gt = !0),
            (ya = null),
            (Oe = !1),
            t !== null && Qf(e, t),
            (e = ps(e, l.children)),
            (e.flags |= 4096));
      return e;
    }
    return n
      ? (Ta(),
        (h = l.fallback),
        (n = e.mode),
        (_ = t.child),
        (O = _.sibling),
        (l = We(_, { mode: "hidden", children: l.children })),
        (l.subtreeFlags = _.subtreeFlags & 65011712),
        O !== null ? (h = We(O, h)) : ((h = ka(h, n, a, null)), (h.flags |= 2)),
        (h.return = e),
        (l.return = e),
        (l.sibling = h),
        (e.child = l),
        jn(null, l),
        (l = e.child),
        (h = t.child.memoizedState),
        h === null
          ? (h = vs(a))
          : ((n = h.cachePool),
            n !== null
              ? ((_ = Xt._currentValue), (n = n.parent !== _ ? { parent: _, pool: _ } : n))
              : (n = Wf()),
            (h = { baseLanes: h.baseLanes | a, cachePool: n })),
        (l.memoizedState = h),
        (l.childLanes = ys(t, r, a)),
        (e.memoizedState = ms),
        jn(t.child, l))
      : (Ma(e),
        (a = t.child),
        (t = a.sibling),
        (a = We(a, { mode: "visible", children: l.children })),
        (a.return = e),
        (a.sibling = null),
        t !== null &&
          ((r = e.deletions), r === null ? ((e.deletions = [t]), (e.flags |= 16)) : r.push(t)),
        (e.child = a),
        (e.memoizedState = null),
        a);
  }
  function ps(t, e) {
    return ((e = li({ mode: "visible", children: e }, t.mode)), (e.return = t), (t.child = e));
  }
  function li(t, e) {
    return ((t = ve(22, t, null, e)), (t.lanes = 0), t);
  }
  function gs(t, e, a) {
    return (
      el(e, t.child, null, a),
      (t = ps(e, e.pendingProps.children)),
      (t.flags |= 2),
      (e.memoizedState = null),
      t
    );
  }
  function sd(t, e, a) {
    t.lanes |= e;
    var l = t.alternate;
    (l !== null && (l.lanes |= e), Uc(t.return, e, a));
  }
  function Ss(t, e, a, l, n, i) {
    var r = t.memoizedState;
    r === null
      ? (t.memoizedState = {
          isBackwards: e,
          rendering: null,
          renderingStartTime: 0,
          last: l,
          tail: a,
          tailMode: n,
          treeForkCount: i,
        })
      : ((r.isBackwards = e),
        (r.rendering = null),
        (r.renderingStartTime = 0),
        (r.last = l),
        (r.tail = a),
        (r.tailMode = n),
        (r.treeForkCount = i));
  }
  function od(t, e, a) {
    var l = e.pendingProps,
      n = l.revealOrder,
      i = l.tail;
    l = l.children;
    var r = Yt.current,
      h = (r & 2) !== 0;
    if (
      (h ? ((r = (r & 1) | 2), (e.flags |= 128)) : (r &= 1),
      Q(Yt, r),
      $t(t, e, l, a),
      (l = gt ? Rn : 0),
      !h && t !== null && (t.flags & 128) !== 0)
    )
      t: for (t = e.child; t !== null; ) {
        if (t.tag === 13) t.memoizedState !== null && sd(t, a, e);
        else if (t.tag === 19) sd(t, a, e);
        else if (t.child !== null) {
          ((t.child.return = t), (t = t.child));
          continue;
        }
        if (t === e) break t;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === e) break t;
          t = t.return;
        }
        ((t.sibling.return = t.return), (t = t.sibling));
      }
    switch (n) {
      case "forwards":
        for (a = e.child, n = null; a !== null; )
          ((t = a.alternate), t !== null && Zu(t) === null && (n = a), (a = a.sibling));
        ((a = n),
          a === null ? ((n = e.child), (e.child = null)) : ((n = a.sibling), (a.sibling = null)),
          Ss(e, !1, n, a, i, l));
        break;
      case "backwards":
      case "unstable_legacy-backwards":
        for (a = null, n = e.child, e.child = null; n !== null; ) {
          if (((t = n.alternate), t !== null && Zu(t) === null)) {
            e.child = n;
            break;
          }
          ((t = n.sibling), (n.sibling = a), (a = n), (n = t));
        }
        Ss(e, !0, a, null, i, l);
        break;
      case "together":
        Ss(e, !1, null, null, void 0, l);
        break;
      default:
        e.memoizedState = null;
    }
    return e.child;
  }
  function ea(t, e, a) {
    if (
      (t !== null && (e.dependencies = t.dependencies), (Aa |= e.lanes), (a & e.childLanes) === 0)
    )
      if (t !== null) {
        if ((Hl(t, e, a, !1), (a & e.childLanes) === 0)) return null;
      } else return null;
    if (t !== null && e.child !== t.child) throw Error(o(153));
    if (e.child !== null) {
      for (t = e.child, a = We(t, t.pendingProps), e.child = a, a.return = e; t.sibling !== null; )
        ((t = t.sibling), (a = a.sibling = We(t, t.pendingProps)), (a.return = e));
      a.sibling = null;
    }
    return e.child;
  }
  function bs(t, e) {
    return (t.lanes & e) !== 0 ? !0 : ((t = t.dependencies), !!(t !== null && ju(t)));
  }
  function my(t, e, a) {
    switch (e.tag) {
      case 3:
        (wt(e, e.stateNode.containerInfo), ga(e, Xt, t.memoizedState.cache), Wa());
        break;
      case 27:
      case 5:
        je(e);
        break;
      case 4:
        wt(e, e.stateNode.containerInfo);
        break;
      case 10:
        ga(e, e.type, e.memoizedProps.value);
        break;
      case 31:
        if (e.memoizedState !== null) return ((e.flags |= 128), Zc(e), null);
        break;
      case 13:
        var l = e.memoizedState;
        if (l !== null)
          return l.dehydrated !== null
            ? (Ma(e), (e.flags |= 128), null)
            : (a & e.child.childLanes) !== 0
              ? cd(t, e, a)
              : (Ma(e), (t = ea(t, e, a)), t !== null ? t.sibling : null);
        Ma(e);
        break;
      case 19:
        var n = (t.flags & 128) !== 0;
        if (
          ((l = (a & e.childLanes) !== 0),
          l || (Hl(t, e, a, !1), (l = (a & e.childLanes) !== 0)),
          n)
        ) {
          if (l) return od(t, e, a);
          e.flags |= 128;
        }
        if (
          ((n = e.memoizedState),
          n !== null && ((n.rendering = null), (n.tail = null), (n.lastEffect = null)),
          Q(Yt, Yt.current),
          l)
        )
          break;
        return null;
      case 22:
        return ((e.lanes = 0), ed(t, e, a, e.pendingProps));
      case 24:
        ga(e, Xt, t.memoizedState.cache);
    }
    return ea(t, e, a);
  }
  function fd(t, e, a) {
    if (t !== null)
      if (t.memoizedProps !== e.pendingProps) Vt = !0;
      else {
        if (!bs(t, a) && (e.flags & 128) === 0) return ((Vt = !1), my(t, e, a));
        Vt = (t.flags & 131072) !== 0;
      }
    else ((Vt = !1), gt && (e.flags & 1048576) !== 0 && Xf(e, Rn, e.index));
    switch (((e.lanes = 0), e.tag)) {
      case 16:
        t: {
          var l = e.pendingProps;
          if (((t = Ia(e.elementType)), (e.type = t), typeof t == "function"))
            Ec(t)
              ? ((l = ll(t, l)), (e.tag = 1), (e = ud(null, e, t, l, a)))
              : ((e.tag = 0), (e = hs(null, e, t, l, a)));
          else {
            if (t != null) {
              var n = t.$$typeof;
              if (n === V) {
                ((e.tag = 11), (e = $r(null, e, t, l, a)));
                break t;
              } else if (n === w) {
                ((e.tag = 14), (e = Ir(null, e, t, l, a)));
                break t;
              }
            }
            throw ((e = Ht(t) || t), Error(o(306, e, "")));
          }
        }
        return e;
      case 0:
        return hs(t, e, e.type, e.pendingProps, a);
      case 1:
        return ((l = e.type), (n = ll(l, e.pendingProps)), ud(t, e, l, n, a));
      case 3:
        t: {
          if ((wt(e, e.stateNode.containerInfo), t === null)) throw Error(o(387));
          l = e.pendingProps;
          var i = e.memoizedState;
          ((n = i.element), Yc(t, e), Ln(e, l, null, a));
          var r = e.memoizedState;
          if (
            ((l = r.cache),
            ga(e, Xt, l),
            l !== i.cache && Bc(e, [Xt], a, !0),
            Dn(),
            (l = r.element),
            i.isDehydrated)
          )
            if (
              ((i = { element: l, isDehydrated: !1, cache: r.cache }),
              (e.updateQueue.baseState = i),
              (e.memoizedState = i),
              e.flags & 256)
            ) {
              e = id(t, e, l, a);
              break t;
            } else if (l !== n) {
              ((n = Ee(Error(o(424)), e)), En(n), (e = id(t, e, l, a)));
              break t;
            } else
              for (
                t = e.stateNode.containerInfo,
                  t.nodeType === 9
                    ? (t = t.body)
                    : (t = t.nodeName === "HTML" ? t.ownerDocument.body : t),
                  Lt = Ce(t.firstChild),
                  Ft = e,
                  gt = !0,
                  ya = null,
                  Oe = !0,
                  a = er(e, null, l, a),
                  e.child = a;
                a;
              )
                ((a.flags = (a.flags & -3) | 4096), (a = a.sibling));
          else {
            if ((Wa(), l === n)) {
              e = ea(t, e, a);
              break t;
            }
            $t(t, e, l, a);
          }
          e = e.child;
        }
        return e;
      case 26:
        return (
          ai(t, e),
          t === null
            ? (a = _h(e.type, null, e.pendingProps, null))
              ? (e.memoizedState = a)
              : gt ||
                ((a = e.type),
                (t = e.pendingProps),
                (l = Si(ot.current).createElement(a)),
                (l[Wt] = e),
                (l[ne] = t),
                It(l, a, t),
                Jt(l),
                (e.stateNode = l))
            : (e.memoizedState = _h(e.type, t.memoizedProps, e.pendingProps, t.memoizedState)),
          null
        );
      case 27:
        return (
          je(e),
          t === null &&
            gt &&
            ((l = e.stateNode = gh(e.type, e.pendingProps, ot.current)),
            (Ft = e),
            (Oe = !0),
            (n = Lt),
            Da(e.type) ? ((Is = n), (Lt = Ce(l.firstChild))) : (Lt = n)),
          $t(t, e, e.pendingProps.children, a),
          ai(t, e),
          t === null && (e.flags |= 4194304),
          e.child
        );
      case 5:
        return (
          t === null &&
            gt &&
            ((n = l = Lt) &&
              ((l = Vy(l, e.type, e.pendingProps, Oe)),
              l !== null
                ? ((e.stateNode = l), (Ft = e), (Lt = Ce(l.firstChild)), (Oe = !1), (n = !0))
                : (n = !1)),
            n || pa(e)),
          je(e),
          (n = e.type),
          (i = e.pendingProps),
          (r = t !== null ? t.memoizedProps : null),
          (l = i.children),
          ks(n, i) ? (l = null) : r !== null && ks(n, r) && (e.flags |= 32),
          e.memoizedState !== null && ((n = Jc(t, e, uy, null, null, a)), ($n._currentValue = n)),
          ai(t, e),
          $t(t, e, l, a),
          e.child
        );
      case 6:
        return (
          t === null &&
            gt &&
            ((t = a = Lt) &&
              ((a = Zy(a, e.pendingProps, Oe)),
              a !== null ? ((e.stateNode = a), (Ft = e), (Lt = null), (t = !0)) : (t = !1)),
            t || pa(e)),
          null
        );
      case 13:
        return cd(t, e, a);
      case 4:
        return (
          wt(e, e.stateNode.containerInfo),
          (l = e.pendingProps),
          t === null ? (e.child = el(e, null, l, a)) : $t(t, e, l, a),
          e.child
        );
      case 11:
        return $r(t, e, e.type, e.pendingProps, a);
      case 7:
        return ($t(t, e, e.pendingProps, a), e.child);
      case 8:
        return ($t(t, e, e.pendingProps.children, a), e.child);
      case 12:
        return ($t(t, e, e.pendingProps.children, a), e.child);
      case 10:
        return ((l = e.pendingProps), ga(e, e.type, l.value), $t(t, e, l.children, a), e.child);
      case 9:
        return (
          (n = e.type._context),
          (l = e.pendingProps.children),
          Pa(e),
          (n = Pt(n)),
          (l = l(n)),
          (e.flags |= 1),
          $t(t, e, l, a),
          e.child
        );
      case 14:
        return Ir(t, e, e.type, e.pendingProps, a);
      case 15:
        return td(t, e, e.type, e.pendingProps, a);
      case 19:
        return od(t, e, a);
      case 31:
        return hy(t, e, a);
      case 22:
        return ed(t, e, a, e.pendingProps);
      case 24:
        return (
          Pa(e),
          (l = Pt(Xt)),
          t === null
            ? ((n = jc()),
              n === null &&
                ((n = Ct),
                (i = Nc()),
                (n.pooledCache = i),
                i.refCount++,
                i !== null && (n.pooledCacheLanes |= a),
                (n = i)),
              (e.memoizedState = { parent: l, cache: n }),
              wc(e),
              ga(e, Xt, n))
            : ((t.lanes & a) !== 0 && (Yc(t, e), Ln(e, null, null, a), Dn()),
              (n = t.memoizedState),
              (i = e.memoizedState),
              n.parent !== l
                ? ((n = { parent: l, cache: l }),
                  (e.memoizedState = n),
                  e.lanes === 0 && (e.memoizedState = e.updateQueue.baseState = n),
                  ga(e, Xt, l))
                : ((l = i.cache), ga(e, Xt, l), l !== n.cache && Bc(e, [Xt], a, !0))),
          $t(t, e, e.pendingProps.children, a),
          e.child
        );
      case 29:
        throw e.pendingProps;
    }
    throw Error(o(156, e.tag));
  }
  function aa(t) {
    t.flags |= 4;
  }
  function _s(t, e, a, l, n) {
    if (((e = (t.mode & 32) !== 0) && (e = !1), e)) {
      if (((t.flags |= 16777216), (n & 335544128) === n))
        if (t.stateNode.complete) t.flags |= 8192;
        else if (jd()) t.flags |= 8192;
        else throw ((tl = Gu), qc);
    } else t.flags &= -16777217;
  }
  function rd(t, e) {
    if (e.type !== "stylesheet" || (e.state.loading & 4) !== 0) t.flags &= -16777217;
    else if (((t.flags |= 16777216), !Ah(e)))
      if (jd()) t.flags |= 8192;
      else throw ((tl = Gu), qc);
  }
  function ni(t, e) {
    (e !== null && (t.flags |= 4),
      t.flags & 16384 && ((e = t.tag !== 22 ? Qo() : 536870912), (t.lanes |= e), (kl |= e)));
  }
  function qn(t, e) {
    if (!gt)
      switch (t.tailMode) {
        case "hidden":
          e = t.tail;
          for (var a = null; e !== null; ) (e.alternate !== null && (a = e), (e = e.sibling));
          a === null ? (t.tail = null) : (a.sibling = null);
          break;
        case "collapsed":
          a = t.tail;
          for (var l = null; a !== null; ) (a.alternate !== null && (l = a), (a = a.sibling));
          l === null
            ? e || t.tail === null
              ? (t.tail = null)
              : (t.tail.sibling = null)
            : (l.sibling = null);
      }
  }
  function Ut(t) {
    var e = t.alternate !== null && t.alternate.child === t.child,
      a = 0,
      l = 0;
    if (e)
      for (var n = t.child; n !== null; )
        ((a |= n.lanes | n.childLanes),
          (l |= n.subtreeFlags & 65011712),
          (l |= n.flags & 65011712),
          (n.return = t),
          (n = n.sibling));
    else
      for (n = t.child; n !== null; )
        ((a |= n.lanes | n.childLanes),
          (l |= n.subtreeFlags),
          (l |= n.flags),
          (n.return = t),
          (n = n.sibling));
    return ((t.subtreeFlags |= l), (t.childLanes = a), e);
  }
  function vy(t, e, a) {
    var l = e.pendingProps;
    switch ((xc(e), e.tag)) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return (Ut(e), null);
      case 1:
        return (Ut(e), null);
      case 3:
        return (
          (a = e.stateNode),
          (l = null),
          t !== null && (l = t.memoizedState.cache),
          e.memoizedState.cache !== l && (e.flags |= 2048),
          $e(Xt),
          Dt(),
          a.pendingContext && ((a.context = a.pendingContext), (a.pendingContext = null)),
          (t === null || t.child === null) &&
            (Nl(e)
              ? aa(e)
              : t === null ||
                (t.memoizedState.isDehydrated && (e.flags & 256) === 0) ||
                ((e.flags |= 1024), Dc())),
          Ut(e),
          null
        );
      case 26:
        var n = e.type,
          i = e.memoizedState;
        return (
          t === null
            ? (aa(e), i !== null ? (Ut(e), rd(e, i)) : (Ut(e), _s(e, n, null, l, a)))
            : i
              ? i !== t.memoizedState
                ? (aa(e), Ut(e), rd(e, i))
                : (Ut(e), (e.flags &= -16777217))
              : ((t = t.memoizedProps), t !== l && aa(e), Ut(e), _s(e, n, t, l, a)),
          null
        );
      case 27:
        if ((Ve(e), (a = ot.current), (n = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== l && aa(e);
        else {
          if (!l) {
            if (e.stateNode === null) throw Error(o(166));
            return (Ut(e), null);
          }
          ((t = Z.current), Nl(e) ? Vf(e) : ((t = gh(n, l, a)), (e.stateNode = t), aa(e)));
        }
        return (Ut(e), null);
      case 5:
        if ((Ve(e), (n = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== l && aa(e);
        else {
          if (!l) {
            if (e.stateNode === null) throw Error(o(166));
            return (Ut(e), null);
          }
          if (((i = Z.current), Nl(e))) Vf(e);
          else {
            var r = Si(ot.current);
            switch (i) {
              case 1:
                i = r.createElementNS("http://www.w3.org/2000/svg", n);
                break;
              case 2:
                i = r.createElementNS("http://www.w3.org/1998/Math/MathML", n);
                break;
              default:
                switch (n) {
                  case "svg":
                    i = r.createElementNS("http://www.w3.org/2000/svg", n);
                    break;
                  case "math":
                    i = r.createElementNS("http://www.w3.org/1998/Math/MathML", n);
                    break;
                  case "script":
                    ((i = r.createElement("div")),
                      (i.innerHTML = "<script><\/script>"),
                      (i = i.removeChild(i.firstChild)));
                    break;
                  case "select":
                    ((i =
                      typeof l.is == "string"
                        ? r.createElement("select", { is: l.is })
                        : r.createElement("select")),
                      l.multiple ? (i.multiple = !0) : l.size && (i.size = l.size));
                    break;
                  default:
                    i =
                      typeof l.is == "string"
                        ? r.createElement(n, { is: l.is })
                        : r.createElement(n);
                }
            }
            ((i[Wt] = e), (i[ne] = l));
            t: for (r = e.child; r !== null; ) {
              if (r.tag === 5 || r.tag === 6) i.appendChild(r.stateNode);
              else if (r.tag !== 4 && r.tag !== 27 && r.child !== null) {
                ((r.child.return = r), (r = r.child));
                continue;
              }
              if (r === e) break t;
              for (; r.sibling === null; ) {
                if (r.return === null || r.return === e) break t;
                r = r.return;
              }
              ((r.sibling.return = r.return), (r = r.sibling));
            }
            e.stateNode = i;
            t: switch ((It(i, n, l), n)) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                l = !!l.autoFocus;
                break t;
              case "img":
                l = !0;
                break t;
              default:
                l = !1;
            }
            l && aa(e);
          }
        }
        return (Ut(e), _s(e, e.type, t === null ? null : t.memoizedProps, e.pendingProps, a), null);
      case 6:
        if (t && e.stateNode != null) t.memoizedProps !== l && aa(e);
        else {
          if (typeof l != "string" && e.stateNode === null) throw Error(o(166));
          if (((t = ot.current), Nl(e))) {
            if (((t = e.stateNode), (a = e.memoizedProps), (l = null), (n = Ft), n !== null))
              switch (n.tag) {
                case 27:
                case 5:
                  l = n.memoizedProps;
              }
            ((t[Wt] = e),
              (t = !!(
                t.nodeValue === a ||
                (l !== null && l.suppressHydrationWarning === !0) ||
                ch(t.nodeValue, a)
              )),
              t || pa(e, !0));
          } else ((t = Si(t).createTextNode(l)), (t[Wt] = e), (e.stateNode = t));
        }
        return (Ut(e), null);
      case 31:
        if (((a = e.memoizedState), t === null || t.memoizedState !== null)) {
          if (((l = Nl(e)), a !== null)) {
            if (t === null) {
              if (!l) throw Error(o(318));
              if (((t = e.memoizedState), (t = t !== null ? t.dehydrated : null), !t))
                throw Error(o(557));
              t[Wt] = e;
            } else (Wa(), (e.flags & 128) === 0 && (e.memoizedState = null), (e.flags |= 4));
            (Ut(e), (t = !1));
          } else
            ((a = Dc()),
              t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = a),
              (t = !0));
          if (!t) return e.flags & 256 ? (pe(e), e) : (pe(e), null);
          if ((e.flags & 128) !== 0) throw Error(o(558));
        }
        return (Ut(e), null);
      case 13:
        if (
          ((l = e.memoizedState),
          t === null || (t.memoizedState !== null && t.memoizedState.dehydrated !== null))
        ) {
          if (((n = Nl(e)), l !== null && l.dehydrated !== null)) {
            if (t === null) {
              if (!n) throw Error(o(318));
              if (((n = e.memoizedState), (n = n !== null ? n.dehydrated : null), !n))
                throw Error(o(317));
              n[Wt] = e;
            } else (Wa(), (e.flags & 128) === 0 && (e.memoizedState = null), (e.flags |= 4));
            (Ut(e), (n = !1));
          } else
            ((n = Dc()),
              t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = n),
              (n = !0));
          if (!n) return e.flags & 256 ? (pe(e), e) : (pe(e), null);
        }
        return (
          pe(e),
          (e.flags & 128) !== 0
            ? ((e.lanes = a), e)
            : ((a = l !== null),
              (t = t !== null && t.memoizedState !== null),
              a &&
                ((l = e.child),
                (n = null),
                l.alternate !== null &&
                  l.alternate.memoizedState !== null &&
                  l.alternate.memoizedState.cachePool !== null &&
                  (n = l.alternate.memoizedState.cachePool.pool),
                (i = null),
                l.memoizedState !== null &&
                  l.memoizedState.cachePool !== null &&
                  (i = l.memoizedState.cachePool.pool),
                i !== n && (l.flags |= 2048)),
              a !== t && a && (e.child.flags |= 8192),
              ni(e, e.updateQueue),
              Ut(e),
              null)
        );
      case 4:
        return (Dt(), t === null && Qs(e.stateNode.containerInfo), Ut(e), null);
      case 10:
        return ($e(e.type), Ut(e), null);
      case 19:
        if ((j(Yt), (l = e.memoizedState), l === null)) return (Ut(e), null);
        if (((n = (e.flags & 128) !== 0), (i = l.rendering), i === null))
          if (n) qn(l, !1);
          else {
            if (qt !== 0 || (t !== null && (t.flags & 128) !== 0))
              for (t = e.child; t !== null; ) {
                if (((i = Zu(t)), i !== null)) {
                  for (
                    e.flags |= 128,
                      qn(l, !1),
                      t = i.updateQueue,
                      e.updateQueue = t,
                      ni(e, t),
                      e.subtreeFlags = 0,
                      t = a,
                      a = e.child;
                    a !== null;
                  )
                    (wf(a, t), (a = a.sibling));
                  return (Q(Yt, (Yt.current & 1) | 2), gt && Fe(e, l.treeForkCount), e.child);
                }
                t = t.sibling;
              }
            l.tail !== null &&
              rt() > oi &&
              ((e.flags |= 128), (n = !0), qn(l, !1), (e.lanes = 4194304));
          }
        else {
          if (!n)
            if (((t = Zu(i)), t !== null)) {
              if (
                ((e.flags |= 128),
                (n = !0),
                (t = t.updateQueue),
                (e.updateQueue = t),
                ni(e, t),
                qn(l, !0),
                l.tail === null && l.tailMode === "hidden" && !i.alternate && !gt)
              )
                return (Ut(e), null);
            } else
              2 * rt() - l.renderingStartTime > oi &&
                a !== 536870912 &&
                ((e.flags |= 128), (n = !0), qn(l, !1), (e.lanes = 4194304));
          l.isBackwards
            ? ((i.sibling = e.child), (e.child = i))
            : ((t = l.last), t !== null ? (t.sibling = i) : (e.child = i), (l.last = i));
        }
        return l.tail !== null
          ? ((t = l.tail),
            (l.rendering = t),
            (l.tail = t.sibling),
            (l.renderingStartTime = rt()),
            (t.sibling = null),
            (a = Yt.current),
            Q(Yt, n ? (a & 1) | 2 : a & 1),
            gt && Fe(e, l.treeForkCount),
            t)
          : (Ut(e), null);
      case 22:
      case 23:
        return (
          pe(e),
          Vc(),
          (l = e.memoizedState !== null),
          t !== null
            ? (t.memoizedState !== null) !== l && (e.flags |= 8192)
            : l && (e.flags |= 8192),
          l
            ? (a & 536870912) !== 0 &&
              (e.flags & 128) === 0 &&
              (Ut(e), e.subtreeFlags & 6 && (e.flags |= 8192))
            : Ut(e),
          (a = e.updateQueue),
          a !== null && ni(e, a.retryQueue),
          (a = null),
          t !== null &&
            t.memoizedState !== null &&
            t.memoizedState.cachePool !== null &&
            (a = t.memoizedState.cachePool.pool),
          (l = null),
          e.memoizedState !== null &&
            e.memoizedState.cachePool !== null &&
            (l = e.memoizedState.cachePool.pool),
          l !== a && (e.flags |= 2048),
          t !== null && j($a),
          null
        );
      case 24:
        return (
          (a = null),
          t !== null && (a = t.memoizedState.cache),
          e.memoizedState.cache !== a && (e.flags |= 2048),
          $e(Xt),
          Ut(e),
          null
        );
      case 25:
        return null;
      case 30:
        return null;
    }
    throw Error(o(156, e.tag));
  }
  function yy(t, e) {
    switch ((xc(e), e.tag)) {
      case 1:
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 3:
        return (
          $e(Xt),
          Dt(),
          (t = e.flags),
          (t & 65536) !== 0 && (t & 128) === 0 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 26:
      case 27:
      case 5:
        return (Ve(e), null);
      case 31:
        if (e.memoizedState !== null) {
          if ((pe(e), e.alternate === null)) throw Error(o(340));
          Wa();
        }
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 13:
        if ((pe(e), (t = e.memoizedState), t !== null && t.dehydrated !== null)) {
          if (e.alternate === null) throw Error(o(340));
          Wa();
        }
        return ((t = e.flags), t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null);
      case 19:
        return (j(Yt), null);
      case 4:
        return (Dt(), null);
      case 10:
        return ($e(e.type), null);
      case 22:
      case 23:
        return (
          pe(e),
          Vc(),
          t !== null && j($a),
          (t = e.flags),
          t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 24:
        return ($e(Xt), null);
      case 25:
        return null;
      default:
        return null;
    }
  }
  function dd(t, e) {
    switch ((xc(e), e.tag)) {
      case 3:
        ($e(Xt), Dt());
        break;
      case 26:
      case 27:
      case 5:
        Ve(e);
        break;
      case 4:
        Dt();
        break;
      case 31:
        e.memoizedState !== null && pe(e);
        break;
      case 13:
        pe(e);
        break;
      case 19:
        j(Yt);
        break;
      case 10:
        $e(e.type);
        break;
      case 22:
      case 23:
        (pe(e), Vc(), t !== null && j($a));
        break;
      case 24:
        $e(Xt);
    }
  }
  function wn(t, e) {
    try {
      var a = e.updateQueue,
        l = a !== null ? a.lastEffect : null;
      if (l !== null) {
        var n = l.next;
        a = n;
        do {
          if ((a.tag & t) === t) {
            l = void 0;
            var i = a.create,
              r = a.inst;
            ((l = i()), (r.destroy = l));
          }
          a = a.next;
        } while (a !== n);
      }
    } catch (h) {
      Et(e, e.return, h);
    }
  }
  function Ra(t, e, a) {
    try {
      var l = e.updateQueue,
        n = l !== null ? l.lastEffect : null;
      if (n !== null) {
        var i = n.next;
        l = i;
        do {
          if ((l.tag & t) === t) {
            var r = l.inst,
              h = r.destroy;
            if (h !== void 0) {
              ((r.destroy = void 0), (n = e));
              var _ = a,
                O = h;
              try {
                O();
              } catch (B) {
                Et(n, _, B);
              }
            }
          }
          l = l.next;
        } while (l !== i);
      }
    } catch (B) {
      Et(e, e.return, B);
    }
  }
  function hd(t) {
    var e = t.updateQueue;
    if (e !== null) {
      var a = t.stateNode;
      try {
        lr(e, a);
      } catch (l) {
        Et(t, t.return, l);
      }
    }
  }
  function md(t, e, a) {
    ((a.props = ll(t.type, t.memoizedProps)), (a.state = t.memoizedState));
    try {
      a.componentWillUnmount();
    } catch (l) {
      Et(t, e, l);
    }
  }
  function Yn(t, e) {
    try {
      var a = t.ref;
      if (a !== null) {
        switch (t.tag) {
          case 26:
          case 27:
          case 5:
            var l = t.stateNode;
            break;
          case 30:
            l = t.stateNode;
            break;
          default:
            l = t.stateNode;
        }
        typeof a == "function" ? (t.refCleanup = a(l)) : (a.current = l);
      }
    } catch (n) {
      Et(t, e, n);
    }
  }
  function Ge(t, e) {
    var a = t.ref,
      l = t.refCleanup;
    if (a !== null)
      if (typeof l == "function")
        try {
          l();
        } catch (n) {
          Et(t, e, n);
        } finally {
          ((t.refCleanup = null), (t = t.alternate), t != null && (t.refCleanup = null));
        }
      else if (typeof a == "function")
        try {
          a(null);
        } catch (n) {
          Et(t, e, n);
        }
      else a.current = null;
  }
  function vd(t) {
    var e = t.type,
      a = t.memoizedProps,
      l = t.stateNode;
    try {
      t: switch (e) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          a.autoFocus && l.focus();
          break t;
        case "img":
          a.src ? (l.src = a.src) : a.srcSet && (l.srcset = a.srcSet);
      }
    } catch (n) {
      Et(t, t.return, n);
    }
  }
  function Ms(t, e, a) {
    try {
      var l = t.stateNode;
      (qy(l, t.type, a, e), (l[ne] = e));
    } catch (n) {
      Et(t, t.return, n);
    }
  }
  function yd(t) {
    return (
      t.tag === 5 || t.tag === 3 || t.tag === 26 || (t.tag === 27 && Da(t.type)) || t.tag === 4
    );
  }
  function Ts(t) {
    t: for (;;) {
      for (; t.sibling === null; ) {
        if (t.return === null || yd(t.return)) return null;
        t = t.return;
      }
      for (
        t.sibling.return = t.return, t = t.sibling;
        t.tag !== 5 && t.tag !== 6 && t.tag !== 18;
      ) {
        if ((t.tag === 27 && Da(t.type)) || t.flags & 2 || t.child === null || t.tag === 4)
          continue t;
        ((t.child.return = t), (t = t.child));
      }
      if (!(t.flags & 2)) return t.stateNode;
    }
  }
  function Rs(t, e, a) {
    var l = t.tag;
    if (l === 5 || l === 6)
      ((t = t.stateNode),
        e
          ? (a.nodeType === 9
              ? a.body
              : a.nodeName === "HTML"
                ? a.ownerDocument.body
                : a
            ).insertBefore(t, e)
          : ((e = a.nodeType === 9 ? a.body : a.nodeName === "HTML" ? a.ownerDocument.body : a),
            e.appendChild(t),
            (a = a._reactRootContainer),
            a != null || e.onclick !== null || (e.onclick = Je)));
    else if (
      l !== 4 &&
      (l === 27 && Da(t.type) && ((a = t.stateNode), (e = null)), (t = t.child), t !== null)
    )
      for (Rs(t, e, a), t = t.sibling; t !== null; ) (Rs(t, e, a), (t = t.sibling));
  }
  function ui(t, e, a) {
    var l = t.tag;
    if (l === 5 || l === 6) ((t = t.stateNode), e ? a.insertBefore(t, e) : a.appendChild(t));
    else if (l !== 4 && (l === 27 && Da(t.type) && (a = t.stateNode), (t = t.child), t !== null))
      for (ui(t, e, a), t = t.sibling; t !== null; ) (ui(t, e, a), (t = t.sibling));
  }
  function pd(t) {
    var e = t.stateNode,
      a = t.memoizedProps;
    try {
      for (var l = t.type, n = e.attributes; n.length; ) e.removeAttributeNode(n[0]);
      (It(e, l, a), (e[Wt] = t), (e[ne] = a));
    } catch (i) {
      Et(t, t.return, i);
    }
  }
  var la = !1,
    Zt = !1,
    Es = !1,
    gd = typeof WeakSet == "function" ? WeakSet : Set,
    kt = null;
  function py(t, e) {
    if (((t = t.containerInfo), (Ks = Ai), (t = Cf(t)), gc(t))) {
      if ("selectionStart" in t) var a = { start: t.selectionStart, end: t.selectionEnd };
      else
        t: {
          a = ((a = t.ownerDocument) && a.defaultView) || window;
          var l = a.getSelection && a.getSelection();
          if (l && l.rangeCount !== 0) {
            a = l.anchorNode;
            var n = l.anchorOffset,
              i = l.focusNode;
            l = l.focusOffset;
            try {
              (a.nodeType, i.nodeType);
            } catch {
              a = null;
              break t;
            }
            var r = 0,
              h = -1,
              _ = -1,
              O = 0,
              B = 0,
              q = t,
              x = null;
            e: for (;;) {
              for (
                var C;
                q !== a || (n !== 0 && q.nodeType !== 3) || (h = r + n),
                  q !== i || (l !== 0 && q.nodeType !== 3) || (_ = r + l),
                  q.nodeType === 3 && (r += q.nodeValue.length),
                  (C = q.firstChild) !== null;
              )
                ((x = q), (q = C));
              for (;;) {
                if (q === t) break e;
                if (
                  (x === a && ++O === n && (h = r),
                  x === i && ++B === l && (_ = r),
                  (C = q.nextSibling) !== null)
                )
                  break;
                ((q = x), (x = q.parentNode));
              }
              q = C;
            }
            a = h === -1 || _ === -1 ? null : { start: h, end: _ };
          } else a = null;
        }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (Js = { focusedElem: t, selectionRange: a }, Ai = !1, kt = e; kt !== null; )
      if (((e = kt), (t = e.child), (e.subtreeFlags & 1028) !== 0 && t !== null))
        ((t.return = e), (kt = t));
      else
        for (; kt !== null; ) {
          switch (((e = kt), (i = e.alternate), (t = e.flags), e.tag)) {
            case 0:
              if (
                (t & 4) !== 0 &&
                ((t = e.updateQueue), (t = t !== null ? t.events : null), t !== null)
              )
                for (a = 0; a < t.length; a++) ((n = t[a]), (n.ref.impl = n.nextImpl));
              break;
            case 11:
            case 15:
              break;
            case 1:
              if ((t & 1024) !== 0 && i !== null) {
                ((t = void 0),
                  (a = e),
                  (n = i.memoizedProps),
                  (i = i.memoizedState),
                  (l = a.stateNode));
                try {
                  var F = ll(a.type, n);
                  ((t = l.getSnapshotBeforeUpdate(F, i)),
                    (l.__reactInternalSnapshotBeforeUpdate = t));
                } catch (at) {
                  Et(a, a.return, at);
                }
              }
              break;
            case 3:
              if ((t & 1024) !== 0) {
                if (((t = e.stateNode.containerInfo), (a = t.nodeType), a === 9)) Fs(t);
                else if (a === 1)
                  switch (t.nodeName) {
                    case "HEAD":
                    case "HTML":
                    case "BODY":
                      Fs(t);
                      break;
                    default:
                      t.textContent = "";
                  }
              }
              break;
            case 5:
            case 26:
            case 27:
            case 6:
            case 4:
            case 17:
              break;
            default:
              if ((t & 1024) !== 0) throw Error(o(163));
          }
          if (((t = e.sibling), t !== null)) {
            ((t.return = e.return), (kt = t));
            break;
          }
          kt = e.return;
        }
  }
  function Sd(t, e, a) {
    var l = a.flags;
    switch (a.tag) {
      case 0:
      case 11:
      case 15:
        (ua(t, a), l & 4 && wn(5, a));
        break;
      case 1:
        if ((ua(t, a), l & 4))
          if (((t = a.stateNode), e === null))
            try {
              t.componentDidMount();
            } catch (r) {
              Et(a, a.return, r);
            }
          else {
            var n = ll(a.type, e.memoizedProps);
            e = e.memoizedState;
            try {
              t.componentDidUpdate(n, e, t.__reactInternalSnapshotBeforeUpdate);
            } catch (r) {
              Et(a, a.return, r);
            }
          }
        (l & 64 && hd(a), l & 512 && Yn(a, a.return));
        break;
      case 3:
        if ((ua(t, a), l & 64 && ((t = a.updateQueue), t !== null))) {
          if (((e = null), a.child !== null))
            switch (a.child.tag) {
              case 27:
              case 5:
                e = a.child.stateNode;
                break;
              case 1:
                e = a.child.stateNode;
            }
          try {
            lr(t, e);
          } catch (r) {
            Et(a, a.return, r);
          }
        }
        break;
      case 27:
        e === null && l & 4 && pd(a);
      case 26:
      case 5:
        (ua(t, a), e === null && l & 4 && vd(a), l & 512 && Yn(a, a.return));
        break;
      case 12:
        ua(t, a);
        break;
      case 31:
        (ua(t, a), l & 4 && Md(t, a));
        break;
      case 13:
        (ua(t, a),
          l & 4 && Td(t, a),
          l & 64 &&
            ((t = a.memoizedState),
            t !== null && ((t = t.dehydrated), t !== null && ((a = Ay.bind(null, a)), Ky(t, a)))));
        break;
      case 22:
        if (((l = a.memoizedState !== null || la), !l)) {
          ((e = (e !== null && e.memoizedState !== null) || Zt), (n = la));
          var i = Zt;
          ((la = l),
            (Zt = e) && !i ? ia(t, a, (a.subtreeFlags & 8772) !== 0) : ua(t, a),
            (la = n),
            (Zt = i));
        }
        break;
      case 30:
        break;
      default:
        ua(t, a);
    }
  }
  function bd(t) {
    var e = t.alternate;
    (e !== null && ((t.alternate = null), bd(e)),
      (t.child = null),
      (t.deletions = null),
      (t.sibling = null),
      t.tag === 5 && ((e = t.stateNode), e !== null && ec(e)),
      (t.stateNode = null),
      (t.return = null),
      (t.dependencies = null),
      (t.memoizedProps = null),
      (t.memoizedState = null),
      (t.pendingProps = null),
      (t.stateNode = null),
      (t.updateQueue = null));
  }
  var Bt = null,
    ie = !1;
  function na(t, e, a) {
    for (a = a.child; a !== null; ) (_d(t, e, a), (a = a.sibling));
  }
  function _d(t, e, a) {
    if (de && typeof de.onCommitFiberUnmount == "function")
      try {
        de.onCommitFiberUnmount(fn, a);
      } catch {}
    switch (a.tag) {
      case 26:
        (Zt || Ge(a, e),
          na(t, e, a),
          a.memoizedState
            ? a.memoizedState.count--
            : a.stateNode && ((a = a.stateNode), a.parentNode.removeChild(a)));
        break;
      case 27:
        Zt || Ge(a, e);
        var l = Bt,
          n = ie;
        (Da(a.type) && ((Bt = a.stateNode), (ie = !1)),
          na(t, e, a),
          Wn(a.stateNode),
          (Bt = l),
          (ie = n));
        break;
      case 5:
        Zt || Ge(a, e);
      case 6:
        if (((l = Bt), (n = ie), (Bt = null), na(t, e, a), (Bt = l), (ie = n), Bt !== null))
          if (ie)
            try {
              (Bt.nodeType === 9
                ? Bt.body
                : Bt.nodeName === "HTML"
                  ? Bt.ownerDocument.body
                  : Bt
              ).removeChild(a.stateNode);
            } catch (i) {
              Et(a, e, i);
            }
          else
            try {
              Bt.removeChild(a.stateNode);
            } catch (i) {
              Et(a, e, i);
            }
        break;
      case 18:
        Bt !== null &&
          (ie
            ? ((t = Bt),
              hh(
                t.nodeType === 9 ? t.body : t.nodeName === "HTML" ? t.ownerDocument.body : t,
                a.stateNode,
              ),
              an(t))
            : hh(Bt, a.stateNode));
        break;
      case 4:
        ((l = Bt),
          (n = ie),
          (Bt = a.stateNode.containerInfo),
          (ie = !0),
          na(t, e, a),
          (Bt = l),
          (ie = n));
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        (Ra(2, a, e), Zt || Ra(4, a, e), na(t, e, a));
        break;
      case 1:
        (Zt ||
          (Ge(a, e), (l = a.stateNode), typeof l.componentWillUnmount == "function" && md(a, e, l)),
          na(t, e, a));
        break;
      case 21:
        na(t, e, a);
        break;
      case 22:
        ((Zt = (l = Zt) || a.memoizedState !== null), na(t, e, a), (Zt = l));
        break;
      default:
        na(t, e, a);
    }
  }
  function Md(t, e) {
    if (
      e.memoizedState === null &&
      ((t = e.alternate), t !== null && ((t = t.memoizedState), t !== null))
    ) {
      t = t.dehydrated;
      try {
        an(t);
      } catch (a) {
        Et(e, e.return, a);
      }
    }
  }
  function Td(t, e) {
    if (
      e.memoizedState === null &&
      ((t = e.alternate),
      t !== null && ((t = t.memoizedState), t !== null && ((t = t.dehydrated), t !== null)))
    )
      try {
        an(t);
      } catch (a) {
        Et(e, e.return, a);
      }
  }
  function gy(t) {
    switch (t.tag) {
      case 31:
      case 13:
      case 19:
        var e = t.stateNode;
        return (e === null && (e = t.stateNode = new gd()), e);
      case 22:
        return (
          (t = t.stateNode), (e = t._retryCache), e === null && (e = t._retryCache = new gd()), e
        );
      default:
        throw Error(o(435, t.tag));
    }
  }
  function ii(t, e) {
    var a = gy(t);
    e.forEach(function (l) {
      if (!a.has(l)) {
        a.add(l);
        var n = zy.bind(null, t, l);
        l.then(n, n);
      }
    });
  }
  function ce(t, e) {
    var a = e.deletions;
    if (a !== null)
      for (var l = 0; l < a.length; l++) {
        var n = a[l],
          i = t,
          r = e,
          h = r;
        t: for (; h !== null; ) {
          switch (h.tag) {
            case 27:
              if (Da(h.type)) {
                ((Bt = h.stateNode), (ie = !1));
                break t;
              }
              break;
            case 5:
              ((Bt = h.stateNode), (ie = !1));
              break t;
            case 3:
            case 4:
              ((Bt = h.stateNode.containerInfo), (ie = !0));
              break t;
          }
          h = h.return;
        }
        if (Bt === null) throw Error(o(160));
        (_d(i, r, n),
          (Bt = null),
          (ie = !1),
          (i = n.alternate),
          i !== null && (i.return = null),
          (n.return = null));
      }
    if (e.subtreeFlags & 13886) for (e = e.child; e !== null; ) (Rd(e, t), (e = e.sibling));
  }
  var Ne = null;
  function Rd(t, e) {
    var a = t.alternate,
      l = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        (ce(e, t), se(t), l & 4 && (Ra(3, t, t.return), wn(3, t), Ra(5, t, t.return)));
        break;
      case 1:
        (ce(e, t),
          se(t),
          l & 512 && (Zt || a === null || Ge(a, a.return)),
          l & 64 &&
            la &&
            ((t = t.updateQueue),
            t !== null &&
              ((l = t.callbacks),
              l !== null &&
                ((a = t.shared.hiddenCallbacks),
                (t.shared.hiddenCallbacks = a === null ? l : a.concat(l))))));
        break;
      case 26:
        var n = Ne;
        if ((ce(e, t), se(t), l & 512 && (Zt || a === null || Ge(a, a.return)), l & 4)) {
          var i = a !== null ? a.memoizedState : null;
          if (((l = t.memoizedState), a === null))
            if (l === null)
              if (t.stateNode === null) {
                t: {
                  ((l = t.type), (a = t.memoizedProps), (n = n.ownerDocument || n));
                  e: switch (l) {
                    case "title":
                      ((i = n.getElementsByTagName("title")[0]),
                        (!i ||
                          i[hn] ||
                          i[Wt] ||
                          i.namespaceURI === "http://www.w3.org/2000/svg" ||
                          i.hasAttribute("itemprop")) &&
                          ((i = n.createElement(l)),
                          n.head.insertBefore(i, n.querySelector("head > title"))),
                        It(i, l, a),
                        (i[Wt] = t),
                        Jt(i),
                        (l = i));
                      break t;
                    case "link":
                      var r = Rh("link", "href", n).get(l + (a.href || ""));
                      if (r) {
                        for (var h = 0; h < r.length; h++)
                          if (
                            ((i = r[h]),
                            i.getAttribute("href") ===
                              (a.href == null || a.href === "" ? null : a.href) &&
                              i.getAttribute("rel") === (a.rel == null ? null : a.rel) &&
                              i.getAttribute("title") === (a.title == null ? null : a.title) &&
                              i.getAttribute("crossorigin") ===
                                (a.crossOrigin == null ? null : a.crossOrigin))
                          ) {
                            r.splice(h, 1);
                            break e;
                          }
                      }
                      ((i = n.createElement(l)), It(i, l, a), n.head.appendChild(i));
                      break;
                    case "meta":
                      if ((r = Rh("meta", "content", n).get(l + (a.content || "")))) {
                        for (h = 0; h < r.length; h++)
                          if (
                            ((i = r[h]),
                            i.getAttribute("content") ===
                              (a.content == null ? null : "" + a.content) &&
                              i.getAttribute("name") === (a.name == null ? null : a.name) &&
                              i.getAttribute("property") ===
                                (a.property == null ? null : a.property) &&
                              i.getAttribute("http-equiv") ===
                                (a.httpEquiv == null ? null : a.httpEquiv) &&
                              i.getAttribute("charset") === (a.charSet == null ? null : a.charSet))
                          ) {
                            r.splice(h, 1);
                            break e;
                          }
                      }
                      ((i = n.createElement(l)), It(i, l, a), n.head.appendChild(i));
                      break;
                    default:
                      throw Error(o(468, l));
                  }
                  ((i[Wt] = t), Jt(i), (l = i));
                }
                t.stateNode = l;
              } else Eh(n, t.type, t.stateNode);
            else t.stateNode = Th(n, l, t.memoizedProps);
          else
            i !== l
              ? (i === null
                  ? a.stateNode !== null && ((a = a.stateNode), a.parentNode.removeChild(a))
                  : i.count--,
                l === null ? Eh(n, t.type, t.stateNode) : Th(n, l, t.memoizedProps))
              : l === null && t.stateNode !== null && Ms(t, t.memoizedProps, a.memoizedProps);
        }
        break;
      case 27:
        (ce(e, t),
          se(t),
          l & 512 && (Zt || a === null || Ge(a, a.return)),
          a !== null && l & 4 && Ms(t, t.memoizedProps, a.memoizedProps));
        break;
      case 5:
        if ((ce(e, t), se(t), l & 512 && (Zt || a === null || Ge(a, a.return)), t.flags & 32)) {
          n = t.stateNode;
          try {
            El(n, "");
          } catch (F) {
            Et(t, t.return, F);
          }
        }
        (l & 4 &&
          t.stateNode != null &&
          ((n = t.memoizedProps), Ms(t, n, a !== null ? a.memoizedProps : n)),
          l & 1024 && (Es = !0));
        break;
      case 6:
        if ((ce(e, t), se(t), l & 4)) {
          if (t.stateNode === null) throw Error(o(162));
          ((l = t.memoizedProps), (a = t.stateNode));
          try {
            a.nodeValue = l;
          } catch (F) {
            Et(t, t.return, F);
          }
        }
        break;
      case 3:
        if (
          ((Mi = null),
          (n = Ne),
          (Ne = bi(e.containerInfo)),
          ce(e, t),
          (Ne = n),
          se(t),
          l & 4 && a !== null && a.memoizedState.isDehydrated)
        )
          try {
            an(e.containerInfo);
          } catch (F) {
            Et(t, t.return, F);
          }
        Es && ((Es = !1), Ed(t));
        break;
      case 4:
        ((l = Ne), (Ne = bi(t.stateNode.containerInfo)), ce(e, t), se(t), (Ne = l));
        break;
      case 12:
        (ce(e, t), se(t));
        break;
      case 31:
        (ce(e, t),
          se(t),
          l & 4 && ((l = t.updateQueue), l !== null && ((t.updateQueue = null), ii(t, l))));
        break;
      case 13:
        (ce(e, t),
          se(t),
          t.child.flags & 8192 &&
            (t.memoizedState !== null) != (a !== null && a.memoizedState !== null) &&
            (si = rt()),
          l & 4 && ((l = t.updateQueue), l !== null && ((t.updateQueue = null), ii(t, l))));
        break;
      case 22:
        n = t.memoizedState !== null;
        var _ = a !== null && a.memoizedState !== null,
          O = la,
          B = Zt;
        if (((la = O || n), (Zt = B || _), ce(e, t), (Zt = B), (la = O), se(t), l & 8192))
          t: for (
            e = t.stateNode,
              e._visibility = n ? e._visibility & -2 : e._visibility | 1,
              n && (a === null || _ || la || Zt || nl(t)),
              a = null,
              e = t;
            ;
          ) {
            if (e.tag === 5 || e.tag === 26) {
              if (a === null) {
                _ = a = e;
                try {
                  if (((i = _.stateNode), n))
                    ((r = i.style),
                      typeof r.setProperty == "function"
                        ? r.setProperty("display", "none", "important")
                        : (r.display = "none"));
                  else {
                    h = _.stateNode;
                    var q = _.memoizedProps.style,
                      x = q != null && q.hasOwnProperty("display") ? q.display : null;
                    h.style.display = x == null || typeof x == "boolean" ? "" : ("" + x).trim();
                  }
                } catch (F) {
                  Et(_, _.return, F);
                }
              }
            } else if (e.tag === 6) {
              if (a === null) {
                _ = e;
                try {
                  _.stateNode.nodeValue = n ? "" : _.memoizedProps;
                } catch (F) {
                  Et(_, _.return, F);
                }
              }
            } else if (e.tag === 18) {
              if (a === null) {
                _ = e;
                try {
                  var C = _.stateNode;
                  n ? mh(C, !0) : mh(_.stateNode, !1);
                } catch (F) {
                  Et(_, _.return, F);
                }
              }
            } else if (
              ((e.tag !== 22 && e.tag !== 23) || e.memoizedState === null || e === t) &&
              e.child !== null
            ) {
              ((e.child.return = e), (e = e.child));
              continue;
            }
            if (e === t) break t;
            for (; e.sibling === null; ) {
              if (e.return === null || e.return === t) break t;
              (a === e && (a = null), (e = e.return));
            }
            (a === e && (a = null), (e.sibling.return = e.return), (e = e.sibling));
          }
        l & 4 &&
          ((l = t.updateQueue),
          l !== null && ((a = l.retryQueue), a !== null && ((l.retryQueue = null), ii(t, a))));
        break;
      case 19:
        (ce(e, t),
          se(t),
          l & 4 && ((l = t.updateQueue), l !== null && ((t.updateQueue = null), ii(t, l))));
        break;
      case 30:
        break;
      case 21:
        break;
      default:
        (ce(e, t), se(t));
    }
  }
  function se(t) {
    var e = t.flags;
    if (e & 2) {
      try {
        for (var a, l = t.return; l !== null; ) {
          if (yd(l)) {
            a = l;
            break;
          }
          l = l.return;
        }
        if (a == null) throw Error(o(160));
        switch (a.tag) {
          case 27:
            var n = a.stateNode,
              i = Ts(t);
            ui(t, i, n);
            break;
          case 5:
            var r = a.stateNode;
            a.flags & 32 && (El(r, ""), (a.flags &= -33));
            var h = Ts(t);
            ui(t, h, r);
            break;
          case 3:
          case 4:
            var _ = a.stateNode.containerInfo,
              O = Ts(t);
            Rs(t, O, _);
            break;
          default:
            throw Error(o(161));
        }
      } catch (B) {
        Et(t, t.return, B);
      }
      t.flags &= -3;
    }
    e & 4096 && (t.flags &= -4097);
  }
  function Ed(t) {
    if (t.subtreeFlags & 1024)
      for (t = t.child; t !== null; ) {
        var e = t;
        (Ed(e), e.tag === 5 && e.flags & 1024 && e.stateNode.reset(), (t = t.sibling));
      }
  }
  function ua(t, e) {
    if (e.subtreeFlags & 8772)
      for (e = e.child; e !== null; ) (Sd(t, e.alternate, e), (e = e.sibling));
  }
  function nl(t) {
    for (t = t.child; t !== null; ) {
      var e = t;
      switch (e.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          (Ra(4, e, e.return), nl(e));
          break;
        case 1:
          Ge(e, e.return);
          var a = e.stateNode;
          (typeof a.componentWillUnmount == "function" && md(e, e.return, a), nl(e));
          break;
        case 27:
          Wn(e.stateNode);
        case 26:
        case 5:
          (Ge(e, e.return), nl(e));
          break;
        case 22:
          e.memoizedState === null && nl(e);
          break;
        case 30:
          nl(e);
          break;
        default:
          nl(e);
      }
      t = t.sibling;
    }
  }
  function ia(t, e, a) {
    for (a = a && (e.subtreeFlags & 8772) !== 0, e = e.child; e !== null; ) {
      var l = e.alternate,
        n = t,
        i = e,
        r = i.flags;
      switch (i.tag) {
        case 0:
        case 11:
        case 15:
          (ia(n, i, a), wn(4, i));
          break;
        case 1:
          if ((ia(n, i, a), (l = i), (n = l.stateNode), typeof n.componentDidMount == "function"))
            try {
              n.componentDidMount();
            } catch (O) {
              Et(l, l.return, O);
            }
          if (((l = i), (n = l.updateQueue), n !== null)) {
            var h = l.stateNode;
            try {
              var _ = n.shared.hiddenCallbacks;
              if (_ !== null)
                for (n.shared.hiddenCallbacks = null, n = 0; n < _.length; n++) ar(_[n], h);
            } catch (O) {
              Et(l, l.return, O);
            }
          }
          (a && r & 64 && hd(i), Yn(i, i.return));
          break;
        case 27:
          pd(i);
        case 26:
        case 5:
          (ia(n, i, a), a && l === null && r & 4 && vd(i), Yn(i, i.return));
          break;
        case 12:
          ia(n, i, a);
          break;
        case 31:
          (ia(n, i, a), a && r & 4 && Md(n, i));
          break;
        case 13:
          (ia(n, i, a), a && r & 4 && Td(n, i));
          break;
        case 22:
          (i.memoizedState === null && ia(n, i, a), Yn(i, i.return));
          break;
        case 30:
          break;
        default:
          ia(n, i, a);
      }
      e = e.sibling;
    }
  }
  function As(t, e) {
    var a = null;
    (t !== null &&
      t.memoizedState !== null &&
      t.memoizedState.cachePool !== null &&
      (a = t.memoizedState.cachePool.pool),
      (t = null),
      e.memoizedState !== null &&
        e.memoizedState.cachePool !== null &&
        (t = e.memoizedState.cachePool.pool),
      t !== a && (t != null && t.refCount++, a != null && An(a)));
  }
  function zs(t, e) {
    ((t = null),
      e.alternate !== null && (t = e.alternate.memoizedState.cache),
      (e = e.memoizedState.cache),
      e !== t && (e.refCount++, t != null && An(t)));
  }
  function He(t, e, a, l) {
    if (e.subtreeFlags & 10256) for (e = e.child; e !== null; ) (Ad(t, e, a, l), (e = e.sibling));
  }
  function Ad(t, e, a, l) {
    var n = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        (He(t, e, a, l), n & 2048 && wn(9, e));
        break;
      case 1:
        He(t, e, a, l);
        break;
      case 3:
        (He(t, e, a, l),
          n & 2048 &&
            ((t = null),
            e.alternate !== null && (t = e.alternate.memoizedState.cache),
            (e = e.memoizedState.cache),
            e !== t && (e.refCount++, t != null && An(t))));
        break;
      case 12:
        if (n & 2048) {
          (He(t, e, a, l), (t = e.stateNode));
          try {
            var i = e.memoizedProps,
              r = i.id,
              h = i.onPostCommit;
            typeof h == "function" &&
              h(r, e.alternate === null ? "mount" : "update", t.passiveEffectDuration, -0);
          } catch (_) {
            Et(e, e.return, _);
          }
        } else He(t, e, a, l);
        break;
      case 31:
        He(t, e, a, l);
        break;
      case 13:
        He(t, e, a, l);
        break;
      case 23:
        break;
      case 22:
        ((i = e.stateNode),
          (r = e.alternate),
          e.memoizedState !== null
            ? i._visibility & 2
              ? He(t, e, a, l)
              : Gn(t, e)
            : i._visibility & 2
              ? He(t, e, a, l)
              : ((i._visibility |= 2), Zl(t, e, a, l, (e.subtreeFlags & 10256) !== 0 || !1)),
          n & 2048 && As(r, e));
        break;
      case 24:
        (He(t, e, a, l), n & 2048 && zs(e.alternate, e));
        break;
      default:
        He(t, e, a, l);
    }
  }
  function Zl(t, e, a, l, n) {
    for (n = n && ((e.subtreeFlags & 10256) !== 0 || !1), e = e.child; e !== null; ) {
      var i = t,
        r = e,
        h = a,
        _ = l,
        O = r.flags;
      switch (r.tag) {
        case 0:
        case 11:
        case 15:
          (Zl(i, r, h, _, n), wn(8, r));
          break;
        case 23:
          break;
        case 22:
          var B = r.stateNode;
          (r.memoizedState !== null
            ? B._visibility & 2
              ? Zl(i, r, h, _, n)
              : Gn(i, r)
            : ((B._visibility |= 2), Zl(i, r, h, _, n)),
            n && O & 2048 && As(r.alternate, r));
          break;
        case 24:
          (Zl(i, r, h, _, n), n && O & 2048 && zs(r.alternate, r));
          break;
        default:
          Zl(i, r, h, _, n);
      }
      e = e.sibling;
    }
  }
  function Gn(t, e) {
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; ) {
        var a = t,
          l = e,
          n = l.flags;
        switch (l.tag) {
          case 22:
            (Gn(a, l), n & 2048 && As(l.alternate, l));
            break;
          case 24:
            (Gn(a, l), n & 2048 && zs(l.alternate, l));
            break;
          default:
            Gn(a, l);
        }
        e = e.sibling;
      }
  }
  var Xn = 8192;
  function Kl(t, e, a) {
    if (t.subtreeFlags & Xn) for (t = t.child; t !== null; ) (zd(t, e, a), (t = t.sibling));
  }
  function zd(t, e, a) {
    switch (t.tag) {
      case 26:
        (Kl(t, e, a),
          t.flags & Xn && t.memoizedState !== null && n0(a, Ne, t.memoizedState, t.memoizedProps));
        break;
      case 5:
        Kl(t, e, a);
        break;
      case 3:
      case 4:
        var l = Ne;
        ((Ne = bi(t.stateNode.containerInfo)), Kl(t, e, a), (Ne = l));
        break;
      case 22:
        t.memoizedState === null &&
          ((l = t.alternate),
          l !== null && l.memoizedState !== null
            ? ((l = Xn), (Xn = 16777216), Kl(t, e, a), (Xn = l))
            : Kl(t, e, a));
        break;
      default:
        Kl(t, e, a);
    }
  }
  function Od(t) {
    var e = t.alternate;
    if (e !== null && ((t = e.child), t !== null)) {
      e.child = null;
      do ((e = t.sibling), (t.sibling = null), (t = e));
      while (t !== null);
    }
  }
  function Qn(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var a = 0; a < e.length; a++) {
          var l = e[a];
          ((kt = l), Cd(l, t));
        }
      Od(t);
    }
    if (t.subtreeFlags & 10256) for (t = t.child; t !== null; ) (xd(t), (t = t.sibling));
  }
  function xd(t) {
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        (Qn(t), t.flags & 2048 && Ra(9, t, t.return));
        break;
      case 3:
        Qn(t);
        break;
      case 12:
        Qn(t);
        break;
      case 22:
        var e = t.stateNode;
        t.memoizedState !== null && e._visibility & 2 && (t.return === null || t.return.tag !== 13)
          ? ((e._visibility &= -3), ci(t))
          : Qn(t);
        break;
      default:
        Qn(t);
    }
  }
  function ci(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var a = 0; a < e.length; a++) {
          var l = e[a];
          ((kt = l), Cd(l, t));
        }
      Od(t);
    }
    for (t = t.child; t !== null; ) {
      switch (((e = t), e.tag)) {
        case 0:
        case 11:
        case 15:
          (Ra(8, e, e.return), ci(e));
          break;
        case 22:
          ((a = e.stateNode), a._visibility & 2 && ((a._visibility &= -3), ci(e)));
          break;
        default:
          ci(e);
      }
      t = t.sibling;
    }
  }
  function Cd(t, e) {
    for (; kt !== null; ) {
      var a = kt;
      switch (a.tag) {
        case 0:
        case 11:
        case 15:
          Ra(8, a, e);
          break;
        case 23:
        case 22:
          if (a.memoizedState !== null && a.memoizedState.cachePool !== null) {
            var l = a.memoizedState.cachePool.pool;
            l != null && l.refCount++;
          }
          break;
        case 24:
          An(a.memoizedState.cache);
      }
      if (((l = a.child), l !== null)) ((l.return = a), (kt = l));
      else
        t: for (a = t; kt !== null; ) {
          l = kt;
          var n = l.sibling,
            i = l.return;
          if ((bd(l), l === a)) {
            kt = null;
            break t;
          }
          if (n !== null) {
            ((n.return = i), (kt = n));
            break t;
          }
          kt = i;
        }
    }
  }
  var Sy = {
      getCacheForType: function (t) {
        var e = Pt(Xt),
          a = e.data.get(t);
        return (a === void 0 && ((a = t()), e.data.set(t, a)), a);
      },
      cacheSignal: function () {
        return Pt(Xt).controller.signal;
      },
    },
    by = typeof WeakMap == "function" ? WeakMap : Map,
    Tt = 0,
    Ct = null,
    dt = null,
    vt = 0,
    Rt = 0,
    ge = null,
    Ea = !1,
    Jl = !1,
    Os = !1,
    ca = 0,
    qt = 0,
    Aa = 0,
    ul = 0,
    xs = 0,
    Se = 0,
    kl = 0,
    Vn = null,
    oe = null,
    Cs = !1,
    si = 0,
    Dd = 0,
    oi = 1 / 0,
    fi = null,
    za = null,
    Kt = 0,
    Oa = null,
    Wl = null,
    sa = 0,
    Ds = 0,
    Ls = null,
    Ld = null,
    Zn = 0,
    Us = null;
  function be() {
    return (Tt & 2) !== 0 && vt !== 0 ? vt & -vt : U.T !== null ? ws() : Jo();
  }
  function Ud() {
    if (Se === 0)
      if ((vt & 536870912) === 0 || gt) {
        var t = gu;
        ((gu <<= 1), (gu & 3932160) === 0 && (gu = 262144), (Se = t));
      } else Se = 536870912;
    return ((t = ye.current), t !== null && (t.flags |= 32), Se);
  }
  function fe(t, e, a) {
    (((t === Ct && (Rt === 2 || Rt === 9)) || t.cancelPendingCommit !== null) &&
      (Fl(t, 0), xa(t, vt, Se, !1)),
      dn(t, a),
      ((Tt & 2) === 0 || t !== Ct) &&
        (t === Ct && ((Tt & 2) === 0 && (ul |= a), qt === 4 && xa(t, vt, Se, !1)), Xe(t)));
  }
  function Bd(t, e, a) {
    if ((Tt & 6) !== 0) throw Error(o(327));
    var l = (!a && (e & 127) === 0 && (e & t.expiredLanes) === 0) || rn(t, e),
      n = l ? Ty(t, e) : Ns(t, e, !0),
      i = l;
    do {
      if (n === 0) {
        Jl && !l && xa(t, e, 0, !1);
        break;
      } else {
        if (((a = t.current.alternate), i && !_y(a))) {
          ((n = Ns(t, e, !1)), (i = !1));
          continue;
        }
        if (n === 2) {
          if (((i = e), t.errorRecoveryDisabledLanes & i)) var r = 0;
          else
            ((r = t.pendingLanes & -536870913), (r = r !== 0 ? r : r & 536870912 ? 536870912 : 0));
          if (r !== 0) {
            e = r;
            t: {
              var h = t;
              n = Vn;
              var _ = h.current.memoizedState.isDehydrated;
              if ((_ && (Fl(h, r).flags |= 256), (r = Ns(h, r, !1)), r !== 2)) {
                if (Os && !_) {
                  ((h.errorRecoveryDisabledLanes |= i), (ul |= i), (n = 4));
                  break t;
                }
                ((i = oe), (oe = n), i !== null && (oe === null ? (oe = i) : oe.push.apply(oe, i)));
              }
              n = r;
            }
            if (((i = !1), n !== 2)) continue;
          }
        }
        if (n === 1) {
          (Fl(t, 0), xa(t, e, 0, !0));
          break;
        }
        t: {
          switch (((l = t), (i = n), i)) {
            case 0:
            case 1:
              throw Error(o(345));
            case 4:
              if ((e & 4194048) !== e) break;
            case 6:
              xa(l, e, Se, !Ea);
              break t;
            case 2:
              oe = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(o(329));
          }
          if ((e & 62914560) === e && ((n = si + 300 - rt()), 10 < n)) {
            if ((xa(l, e, Se, !Ea), bu(l, 0, !0) !== 0)) break t;
            ((sa = e),
              (l.timeoutHandle = rh(
                Nd.bind(null, l, a, oe, fi, Cs, e, Se, ul, kl, Ea, i, "Throttled", -0, 0),
                n,
              )));
            break t;
          }
          Nd(l, a, oe, fi, Cs, e, Se, ul, kl, Ea, i, null, -0, 0);
        }
      }
      break;
    } while (!0);
    Xe(t);
  }
  function Nd(t, e, a, l, n, i, r, h, _, O, B, q, x, C) {
    if (((t.timeoutHandle = -1), (q = e.subtreeFlags), q & 8192 || (q & 16785408) === 16785408)) {
      ((q = {
        stylesheets: null,
        count: 0,
        imgCount: 0,
        imgBytes: 0,
        suspenseyImages: [],
        waitingForImages: !0,
        waitingForViewTransition: !1,
        unsuspend: Je,
      }),
        zd(e, i, q));
      var F = (i & 62914560) === i ? si - rt() : (i & 4194048) === i ? Dd - rt() : 0;
      if (((F = u0(q, F)), F !== null)) {
        ((sa = i),
          (t.cancelPendingCommit = F(Qd.bind(null, t, e, i, a, l, n, r, h, _, B, q, null, x, C))),
          xa(t, i, r, !O));
        return;
      }
    }
    Qd(t, e, i, a, l, n, r, h, _);
  }
  function _y(t) {
    for (var e = t; ; ) {
      var a = e.tag;
      if (
        (a === 0 || a === 11 || a === 15) &&
        e.flags & 16384 &&
        ((a = e.updateQueue), a !== null && ((a = a.stores), a !== null))
      )
        for (var l = 0; l < a.length; l++) {
          var n = a[l],
            i = n.getSnapshot;
          n = n.value;
          try {
            if (!me(i(), n)) return !1;
          } catch {
            return !1;
          }
        }
      if (((a = e.child), e.subtreeFlags & 16384 && a !== null)) ((a.return = e), (e = a));
      else {
        if (e === t) break;
        for (; e.sibling === null; ) {
          if (e.return === null || e.return === t) return !0;
          e = e.return;
        }
        ((e.sibling.return = e.return), (e = e.sibling));
      }
    }
    return !0;
  }
  function xa(t, e, a, l) {
    ((e &= ~xs),
      (e &= ~ul),
      (t.suspendedLanes |= e),
      (t.pingedLanes &= ~e),
      l && (t.warmLanes |= e),
      (l = t.expirationTimes));
    for (var n = e; 0 < n; ) {
      var i = 31 - he(n),
        r = 1 << i;
      ((l[i] = -1), (n &= ~r));
    }
    a !== 0 && Vo(t, a, e);
  }
  function ri() {
    return (Tt & 6) === 0 ? (Kn(0), !1) : !0;
  }
  function Bs() {
    if (dt !== null) {
      if (Rt === 0) var t = dt.return;
      else ((t = dt), (Pe = Fa = null), Fc(t), (Yl = null), (On = 0), (t = dt));
      for (; t !== null; ) (dd(t.alternate, t), (t = t.return));
      dt = null;
    }
  }
  function Fl(t, e) {
    var a = t.timeoutHandle;
    (a !== -1 && ((t.timeoutHandle = -1), Gy(a)),
      (a = t.cancelPendingCommit),
      a !== null && ((t.cancelPendingCommit = null), a()),
      (sa = 0),
      Bs(),
      (Ct = t),
      (dt = a = We(t.current, null)),
      (vt = e),
      (Rt = 0),
      (ge = null),
      (Ea = !1),
      (Jl = rn(t, e)),
      (Os = !1),
      (kl = Se = xs = ul = Aa = qt = 0),
      (oe = Vn = null),
      (Cs = !1),
      (e & 8) !== 0 && (e |= e & 32));
    var l = t.entangledLanes;
    if (l !== 0)
      for (t = t.entanglements, l &= e; 0 < l; ) {
        var n = 31 - he(l),
          i = 1 << n;
        ((e |= t[n]), (l &= ~i));
      }
    return ((ca = e), Lu(), a);
  }
  function Hd(t, e) {
    ((ct = null),
      (U.H = Hn),
      e === wl || e === Yu
        ? ((e = $f()), (Rt = 3))
        : e === qc
          ? ((e = $f()), (Rt = 4))
          : (Rt =
              e === ds
                ? 8
                : e !== null && typeof e == "object" && typeof e.then == "function"
                  ? 6
                  : 1),
      (ge = e),
      dt === null && ((qt = 1), ti(t, Ee(e, t.current))));
  }
  function jd() {
    var t = ye.current;
    return t === null
      ? !0
      : (vt & 4194048) === vt
        ? xe === null
        : (vt & 62914560) === vt || (vt & 536870912) !== 0
          ? t === xe
          : !1;
  }
  function qd() {
    var t = U.H;
    return ((U.H = Hn), t === null ? Hn : t);
  }
  function wd() {
    var t = U.A;
    return ((U.A = Sy), t);
  }
  function di() {
    ((qt = 4),
      Ea || ((vt & 4194048) !== vt && ye.current !== null) || (Jl = !0),
      ((Aa & 134217727) === 0 && (ul & 134217727) === 0) || Ct === null || xa(Ct, vt, Se, !1));
  }
  function Ns(t, e, a) {
    var l = Tt;
    Tt |= 2;
    var n = qd(),
      i = wd();
    ((Ct !== t || vt !== e) && ((fi = null), Fl(t, e)), (e = !1));
    var r = qt;
    t: do
      try {
        if (Rt !== 0 && dt !== null) {
          var h = dt,
            _ = ge;
          switch (Rt) {
            case 8:
              (Bs(), (r = 6));
              break t;
            case 3:
            case 2:
            case 9:
            case 6:
              ye.current === null && (e = !0);
              var O = Rt;
              if (((Rt = 0), (ge = null), Pl(t, h, _, O), a && Jl)) {
                r = 0;
                break t;
              }
              break;
            default:
              ((O = Rt), (Rt = 0), (ge = null), Pl(t, h, _, O));
          }
        }
        (My(), (r = qt));
        break;
      } catch (B) {
        Hd(t, B);
      }
    while (!0);
    return (
      e && t.shellSuspendCounter++,
      (Pe = Fa = null),
      (Tt = l),
      (U.H = n),
      (U.A = i),
      dt === null && ((Ct = null), (vt = 0), Lu()),
      r
    );
  }
  function My() {
    for (; dt !== null; ) Yd(dt);
  }
  function Ty(t, e) {
    var a = Tt;
    Tt |= 2;
    var l = qd(),
      n = wd();
    Ct !== t || vt !== e ? ((fi = null), (oi = rt() + 500), Fl(t, e)) : (Jl = rn(t, e));
    t: do
      try {
        if (Rt !== 0 && dt !== null) {
          e = dt;
          var i = ge;
          e: switch (Rt) {
            case 1:
              ((Rt = 0), (ge = null), Pl(t, e, i, 1));
              break;
            case 2:
            case 9:
              if (Ff(i)) {
                ((Rt = 0), (ge = null), Gd(e));
                break;
              }
              ((e = function () {
                ((Rt !== 2 && Rt !== 9) || Ct !== t || (Rt = 7), Xe(t));
              }),
                i.then(e, e));
              break t;
            case 3:
              Rt = 7;
              break t;
            case 4:
              Rt = 5;
              break t;
            case 7:
              Ff(i) ? ((Rt = 0), (ge = null), Gd(e)) : ((Rt = 0), (ge = null), Pl(t, e, i, 7));
              break;
            case 5:
              var r = null;
              switch (dt.tag) {
                case 26:
                  r = dt.memoizedState;
                case 5:
                case 27:
                  var h = dt;
                  if (r ? Ah(r) : h.stateNode.complete) {
                    ((Rt = 0), (ge = null));
                    var _ = h.sibling;
                    if (_ !== null) dt = _;
                    else {
                      var O = h.return;
                      O !== null ? ((dt = O), hi(O)) : (dt = null);
                    }
                    break e;
                  }
              }
              ((Rt = 0), (ge = null), Pl(t, e, i, 5));
              break;
            case 6:
              ((Rt = 0), (ge = null), Pl(t, e, i, 6));
              break;
            case 8:
              (Bs(), (qt = 6));
              break t;
            default:
              throw Error(o(462));
          }
        }
        Ry();
        break;
      } catch (B) {
        Hd(t, B);
      }
    while (!0);
    return (
      (Pe = Fa = null),
      (U.H = l),
      (U.A = n),
      (Tt = a),
      dt !== null ? 0 : ((Ct = null), (vt = 0), Lu(), qt)
    );
  }
  function Ry() {
    for (; dt !== null && !Fi(); ) Yd(dt);
  }
  function Yd(t) {
    var e = fd(t.alternate, t, ca);
    ((t.memoizedProps = t.pendingProps), e === null ? hi(t) : (dt = e));
  }
  function Gd(t) {
    var e = t,
      a = e.alternate;
    switch (e.tag) {
      case 15:
      case 0:
        e = nd(a, e, e.pendingProps, e.type, void 0, vt);
        break;
      case 11:
        e = nd(a, e, e.pendingProps, e.type.render, e.ref, vt);
        break;
      case 5:
        Fc(e);
      default:
        (dd(a, e), (e = dt = wf(e, ca)), (e = fd(a, e, ca)));
    }
    ((t.memoizedProps = t.pendingProps), e === null ? hi(t) : (dt = e));
  }
  function Pl(t, e, a, l) {
    ((Pe = Fa = null), Fc(e), (Yl = null), (On = 0));
    var n = e.return;
    try {
      if (dy(t, n, e, a, vt)) {
        ((qt = 1), ti(t, Ee(a, t.current)), (dt = null));
        return;
      }
    } catch (i) {
      if (n !== null) throw ((dt = n), i);
      ((qt = 1), ti(t, Ee(a, t.current)), (dt = null));
      return;
    }
    e.flags & 32768
      ? (gt || l === 1
          ? (t = !0)
          : Jl || (vt & 536870912) !== 0
            ? (t = !1)
            : ((Ea = t = !0),
              (l === 2 || l === 9 || l === 3 || l === 6) &&
                ((l = ye.current), l !== null && l.tag === 13 && (l.flags |= 16384))),
        Xd(e, t))
      : hi(e);
  }
  function hi(t) {
    var e = t;
    do {
      if ((e.flags & 32768) !== 0) {
        Xd(e, Ea);
        return;
      }
      t = e.return;
      var a = vy(e.alternate, e, ca);
      if (a !== null) {
        dt = a;
        return;
      }
      if (((e = e.sibling), e !== null)) {
        dt = e;
        return;
      }
      dt = e = t;
    } while (e !== null);
    qt === 0 && (qt = 5);
  }
  function Xd(t, e) {
    do {
      var a = yy(t.alternate, t);
      if (a !== null) {
        ((a.flags &= 32767), (dt = a));
        return;
      }
      if (
        ((a = t.return),
        a !== null && ((a.flags |= 32768), (a.subtreeFlags = 0), (a.deletions = null)),
        !e && ((t = t.sibling), t !== null))
      ) {
        dt = t;
        return;
      }
      dt = t = a;
    } while (t !== null);
    ((qt = 6), (dt = null));
  }
  function Qd(t, e, a, l, n, i, r, h, _) {
    t.cancelPendingCommit = null;
    do mi();
    while (Kt !== 0);
    if ((Tt & 6) !== 0) throw Error(o(327));
    if (e !== null) {
      if (e === t.current) throw Error(o(177));
      if (
        ((i = e.lanes | e.childLanes),
        (i |= Tc),
        lv(t, a, i, r, h, _),
        t === Ct && ((dt = Ct = null), (vt = 0)),
        (Wl = e),
        (Oa = t),
        (sa = a),
        (Ds = i),
        (Ls = n),
        (Ld = l),
        (e.subtreeFlags & 10256) !== 0 || (e.flags & 10256) !== 0
          ? ((t.callbackNode = null),
            (t.callbackPriority = 0),
            Oy(yu, function () {
              return (kd(), null);
            }))
          : ((t.callbackNode = null), (t.callbackPriority = 0)),
        (l = (e.flags & 13878) !== 0),
        (e.subtreeFlags & 13878) !== 0 || l)
      ) {
        ((l = U.T), (U.T = null), (n = G.p), (G.p = 2), (r = Tt), (Tt |= 4));
        try {
          py(t, e, a);
        } finally {
          ((Tt = r), (G.p = n), (U.T = l));
        }
      }
      ((Kt = 1), Vd(), Zd(), Kd());
    }
  }
  function Vd() {
    if (Kt === 1) {
      Kt = 0;
      var t = Oa,
        e = Wl,
        a = (e.flags & 13878) !== 0;
      if ((e.subtreeFlags & 13878) !== 0 || a) {
        ((a = U.T), (U.T = null));
        var l = G.p;
        G.p = 2;
        var n = Tt;
        Tt |= 4;
        try {
          Rd(e, t);
          var i = Js,
            r = Cf(t.containerInfo),
            h = i.focusedElem,
            _ = i.selectionRange;
          if (r !== h && h && h.ownerDocument && xf(h.ownerDocument.documentElement, h)) {
            if (_ !== null && gc(h)) {
              var O = _.start,
                B = _.end;
              if ((B === void 0 && (B = O), "selectionStart" in h))
                ((h.selectionStart = O), (h.selectionEnd = Math.min(B, h.value.length)));
              else {
                var q = h.ownerDocument || document,
                  x = (q && q.defaultView) || window;
                if (x.getSelection) {
                  var C = x.getSelection(),
                    F = h.textContent.length,
                    at = Math.min(_.start, F),
                    xt = _.end === void 0 ? at : Math.min(_.end, F);
                  !C.extend && at > xt && ((r = xt), (xt = at), (at = r));
                  var E = Of(h, at),
                    R = Of(h, xt);
                  if (
                    E &&
                    R &&
                    (C.rangeCount !== 1 ||
                      C.anchorNode !== E.node ||
                      C.anchorOffset !== E.offset ||
                      C.focusNode !== R.node ||
                      C.focusOffset !== R.offset)
                  ) {
                    var z = q.createRange();
                    (z.setStart(E.node, E.offset),
                      C.removeAllRanges(),
                      at > xt
                        ? (C.addRange(z), C.extend(R.node, R.offset))
                        : (z.setEnd(R.node, R.offset), C.addRange(z)));
                  }
                }
              }
            }
            for (q = [], C = h; (C = C.parentNode); )
              C.nodeType === 1 && q.push({ element: C, left: C.scrollLeft, top: C.scrollTop });
            for (typeof h.focus == "function" && h.focus(), h = 0; h < q.length; h++) {
              var N = q[h];
              ((N.element.scrollLeft = N.left), (N.element.scrollTop = N.top));
            }
          }
          ((Ai = !!Ks), (Js = Ks = null));
        } finally {
          ((Tt = n), (G.p = l), (U.T = a));
        }
      }
      ((t.current = e), (Kt = 2));
    }
  }
  function Zd() {
    if (Kt === 2) {
      Kt = 0;
      var t = Oa,
        e = Wl,
        a = (e.flags & 8772) !== 0;
      if ((e.subtreeFlags & 8772) !== 0 || a) {
        ((a = U.T), (U.T = null));
        var l = G.p;
        G.p = 2;
        var n = Tt;
        Tt |= 4;
        try {
          Sd(t, e.alternate, e);
        } finally {
          ((Tt = n), (G.p = l), (U.T = a));
        }
      }
      Kt = 3;
    }
  }
  function Kd() {
    if (Kt === 4 || Kt === 3) {
      ((Kt = 0), mu());
      var t = Oa,
        e = Wl,
        a = sa,
        l = Ld;
      (e.subtreeFlags & 10256) !== 0 || (e.flags & 10256) !== 0
        ? (Kt = 5)
        : ((Kt = 0), (Wl = Oa = null), Jd(t, t.pendingLanes));
      var n = t.pendingLanes;
      if (
        (n === 0 && (za = null),
        Ii(a),
        (e = e.stateNode),
        de && typeof de.onCommitFiberRoot == "function")
      )
        try {
          de.onCommitFiberRoot(fn, e, void 0, (e.current.flags & 128) === 128);
        } catch {}
      if (l !== null) {
        ((e = U.T), (n = G.p), (G.p = 2), (U.T = null));
        try {
          for (var i = t.onRecoverableError, r = 0; r < l.length; r++) {
            var h = l[r];
            i(h.value, { componentStack: h.stack });
          }
        } finally {
          ((U.T = e), (G.p = n));
        }
      }
      ((sa & 3) !== 0 && mi(),
        Xe(t),
        (n = t.pendingLanes),
        (a & 261930) !== 0 && (n & 42) !== 0 ? (t === Us ? Zn++ : ((Zn = 0), (Us = t))) : (Zn = 0),
        Kn(0));
    }
  }
  function Jd(t, e) {
    (t.pooledCacheLanes &= e) === 0 &&
      ((e = t.pooledCache), e != null && ((t.pooledCache = null), An(e)));
  }
  function mi() {
    return (Vd(), Zd(), Kd(), kd());
  }
  function kd() {
    if (Kt !== 5) return !1;
    var t = Oa,
      e = Ds;
    Ds = 0;
    var a = Ii(sa),
      l = U.T,
      n = G.p;
    try {
      ((G.p = 32 > a ? 32 : a), (U.T = null), (a = Ls), (Ls = null));
      var i = Oa,
        r = sa;
      if (((Kt = 0), (Wl = Oa = null), (sa = 0), (Tt & 6) !== 0)) throw Error(o(331));
      var h = Tt;
      if (
        ((Tt |= 4),
        xd(i.current),
        Ad(i, i.current, r, a),
        (Tt = h),
        Kn(0, !1),
        de && typeof de.onPostCommitFiberRoot == "function")
      )
        try {
          de.onPostCommitFiberRoot(fn, i);
        } catch {}
      return !0;
    } finally {
      ((G.p = n), (U.T = l), Jd(t, e));
    }
  }
  function Wd(t, e, a) {
    ((e = Ee(a, e)),
      (e = rs(t.stateNode, e, 2)),
      (t = _a(t, e, 2)),
      t !== null && (dn(t, 2), Xe(t)));
  }
  function Et(t, e, a) {
    if (t.tag === 3) Wd(t, t, a);
    else
      for (; e !== null; ) {
        if (e.tag === 3) {
          Wd(e, t, a);
          break;
        } else if (e.tag === 1) {
          var l = e.stateNode;
          if (
            typeof e.type.getDerivedStateFromError == "function" ||
            (typeof l.componentDidCatch == "function" && (za === null || !za.has(l)))
          ) {
            ((t = Ee(a, t)),
              (a = Fr(2)),
              (l = _a(e, a, 2)),
              l !== null && (Pr(a, l, e, t), dn(l, 2), Xe(l)));
            break;
          }
        }
        e = e.return;
      }
  }
  function Hs(t, e, a) {
    var l = t.pingCache;
    if (l === null) {
      l = t.pingCache = new by();
      var n = new Set();
      l.set(e, n);
    } else ((n = l.get(e)), n === void 0 && ((n = new Set()), l.set(e, n)));
    n.has(a) || ((Os = !0), n.add(a), (t = Ey.bind(null, t, e, a)), e.then(t, t));
  }
  function Ey(t, e, a) {
    var l = t.pingCache;
    (l !== null && l.delete(e),
      (t.pingedLanes |= t.suspendedLanes & a),
      (t.warmLanes &= ~a),
      Ct === t &&
        (vt & a) === a &&
        (qt === 4 || (qt === 3 && (vt & 62914560) === vt && 300 > rt() - si)
          ? (Tt & 2) === 0 && Fl(t, 0)
          : (xs |= a),
        kl === vt && (kl = 0)),
      Xe(t));
  }
  function Fd(t, e) {
    (e === 0 && (e = Qo()), (t = Ja(t, e)), t !== null && (dn(t, e), Xe(t)));
  }
  function Ay(t) {
    var e = t.memoizedState,
      a = 0;
    (e !== null && (a = e.retryLane), Fd(t, a));
  }
  function zy(t, e) {
    var a = 0;
    switch (t.tag) {
      case 31:
      case 13:
        var l = t.stateNode,
          n = t.memoizedState;
        n !== null && (a = n.retryLane);
        break;
      case 19:
        l = t.stateNode;
        break;
      case 22:
        l = t.stateNode._retryCache;
        break;
      default:
        throw Error(o(314));
    }
    (l !== null && l.delete(e), Fd(t, a));
  }
  function Oy(t, e) {
    return on(t, e);
  }
  var vi = null,
    $l = null,
    js = !1,
    yi = !1,
    qs = !1,
    Ca = 0;
  function Xe(t) {
    (t !== $l && t.next === null && ($l === null ? (vi = $l = t) : ($l = $l.next = t)),
      (yi = !0),
      js || ((js = !0), Cy()));
  }
  function Kn(t, e) {
    if (!qs && yi) {
      qs = !0;
      do
        for (var a = !1, l = vi; l !== null; ) {
          if (t !== 0) {
            var n = l.pendingLanes;
            if (n === 0) var i = 0;
            else {
              var r = l.suspendedLanes,
                h = l.pingedLanes;
              ((i = (1 << (31 - he(42 | t) + 1)) - 1),
                (i &= n & ~(r & ~h)),
                (i = i & 201326741 ? (i & 201326741) | 1 : i ? i | 2 : 0));
            }
            i !== 0 && ((a = !0), th(l, i));
          } else
            ((i = vt),
              (i = bu(
                l,
                l === Ct ? i : 0,
                l.cancelPendingCommit !== null || l.timeoutHandle !== -1,
              )),
              (i & 3) === 0 || rn(l, i) || ((a = !0), th(l, i)));
          l = l.next;
        }
      while (a);
      qs = !1;
    }
  }
  function xy() {
    Pd();
  }
  function Pd() {
    yi = js = !1;
    var t = 0;
    Ca !== 0 && Yy() && (t = Ca);
    for (var e = rt(), a = null, l = vi; l !== null; ) {
      var n = l.next,
        i = $d(l, e);
      (i === 0
        ? ((l.next = null), a === null ? (vi = n) : (a.next = n), n === null && ($l = a))
        : ((a = l), (t !== 0 || (i & 3) !== 0) && (yi = !0)),
        (l = n));
    }
    ((Kt !== 0 && Kt !== 5) || Kn(t), Ca !== 0 && (Ca = 0));
  }
  function $d(t, e) {
    for (
      var a = t.suspendedLanes,
        l = t.pingedLanes,
        n = t.expirationTimes,
        i = t.pendingLanes & -62914561;
      0 < i;
    ) {
      var r = 31 - he(i),
        h = 1 << r,
        _ = n[r];
      (_ === -1
        ? ((h & a) === 0 || (h & l) !== 0) && (n[r] = av(h, e))
        : _ <= e && (t.expiredLanes |= h),
        (i &= ~h));
    }
    if (
      ((e = Ct),
      (a = vt),
      (a = bu(t, t === e ? a : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1)),
      (l = t.callbackNode),
      a === 0 || (t === e && (Rt === 2 || Rt === 9)) || t.cancelPendingCommit !== null)
    )
      return (l !== null && l !== null && gl(l), (t.callbackNode = null), (t.callbackPriority = 0));
    if ((a & 3) === 0 || rn(t, a)) {
      if (((e = a & -a), e === t.callbackPriority)) return e;
      switch ((l !== null && gl(l), Ii(a))) {
        case 2:
        case 8:
          a = vu;
          break;
        case 32:
          a = yu;
          break;
        case 268435456:
          a = Xo;
          break;
        default:
          a = yu;
      }
      return (
        (l = Id.bind(null, t)), (a = on(a, l)), (t.callbackPriority = e), (t.callbackNode = a), e
      );
    }
    return (
      l !== null && l !== null && gl(l), (t.callbackPriority = 2), (t.callbackNode = null), 2
    );
  }
  function Id(t, e) {
    if (Kt !== 0 && Kt !== 5) return ((t.callbackNode = null), (t.callbackPriority = 0), null);
    var a = t.callbackNode;
    if (mi() && t.callbackNode !== a) return null;
    var l = vt;
    return (
      (l = bu(t, t === Ct ? l : 0, t.cancelPendingCommit !== null || t.timeoutHandle !== -1)),
      l === 0
        ? null
        : (Bd(t, l, e),
          $d(t, rt()),
          t.callbackNode != null && t.callbackNode === a ? Id.bind(null, t) : null)
    );
  }
  function th(t, e) {
    if (mi()) return null;
    Bd(t, e, !0);
  }
  function Cy() {
    Xy(function () {
      (Tt & 6) !== 0 ? on(qe, xy) : Pd();
    });
  }
  function ws() {
    if (Ca === 0) {
      var t = jl;
      (t === 0 && ((t = pu), (pu <<= 1), (pu & 261888) === 0 && (pu = 256)), (Ca = t));
    }
    return Ca;
  }
  function eh(t) {
    return t == null || typeof t == "symbol" || typeof t == "boolean"
      ? null
      : typeof t == "function"
        ? t
        : Ru("" + t);
  }
  function ah(t, e) {
    var a = e.ownerDocument.createElement("input");
    return (
      (a.name = e.name),
      (a.value = e.value),
      t.id && a.setAttribute("form", t.id),
      e.parentNode.insertBefore(a, e),
      (t = new FormData(t)),
      a.parentNode.removeChild(a),
      t
    );
  }
  function Dy(t, e, a, l, n) {
    if (e === "submit" && a && a.stateNode === n) {
      var i = eh((n[ne] || null).action),
        r = l.submitter;
      r &&
        ((e = (e = r[ne] || null) ? eh(e.formAction) : r.getAttribute("formAction")),
        e !== null && ((i = e), (r = null)));
      var h = new Ou("action", "action", null, l, n);
      t.push({
        event: h,
        listeners: [
          {
            instance: null,
            listener: function () {
              if (l.defaultPrevented) {
                if (Ca !== 0) {
                  var _ = r ? ah(n, r) : new FormData(n);
                  us(a, { pending: !0, data: _, method: n.method, action: i }, null, _);
                }
              } else
                typeof i == "function" &&
                  (h.preventDefault(),
                  (_ = r ? ah(n, r) : new FormData(n)),
                  us(a, { pending: !0, data: _, method: n.method, action: i }, i, _));
            },
            currentTarget: n,
          },
        ],
      });
    }
  }
  for (var Ys = 0; Ys < Mc.length; Ys++) {
    var Gs = Mc[Ys],
      Ly = Gs.toLowerCase(),
      Uy = Gs[0].toUpperCase() + Gs.slice(1);
    Be(Ly, "on" + Uy);
  }
  (Be(Uf, "onAnimationEnd"),
    Be(Bf, "onAnimationIteration"),
    Be(Nf, "onAnimationStart"),
    Be("dblclick", "onDoubleClick"),
    Be("focusin", "onFocus"),
    Be("focusout", "onBlur"),
    Be(Wv, "onTransitionRun"),
    Be(Fv, "onTransitionStart"),
    Be(Pv, "onTransitionCancel"),
    Be(Hf, "onTransitionEnd"),
    Tl("onMouseEnter", ["mouseout", "mouseover"]),
    Tl("onMouseLeave", ["mouseout", "mouseover"]),
    Tl("onPointerEnter", ["pointerout", "pointerover"]),
    Tl("onPointerLeave", ["pointerout", "pointerover"]),
    Qa("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")),
    Qa(
      "onSelect",
      "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
        " ",
      ),
    ),
    Qa("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]),
    Qa("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")),
    Qa(
      "onCompositionStart",
      "compositionstart focusout keydown keypress keyup mousedown".split(" "),
    ),
    Qa(
      "onCompositionUpdate",
      "compositionupdate focusout keydown keypress keyup mousedown".split(" "),
    ));
  var Jn =
      "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
        " ",
      ),
    By = new Set(
      "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Jn),
    );
  function lh(t, e) {
    e = (e & 4) !== 0;
    for (var a = 0; a < t.length; a++) {
      var l = t[a],
        n = l.event;
      l = l.listeners;
      t: {
        var i = void 0;
        if (e)
          for (var r = l.length - 1; 0 <= r; r--) {
            var h = l[r],
              _ = h.instance,
              O = h.currentTarget;
            if (((h = h.listener), _ !== i && n.isPropagationStopped())) break t;
            ((i = h), (n.currentTarget = O));
            try {
              i(n);
            } catch (B) {
              Du(B);
            }
            ((n.currentTarget = null), (i = _));
          }
        else
          for (r = 0; r < l.length; r++) {
            if (
              ((h = l[r]),
              (_ = h.instance),
              (O = h.currentTarget),
              (h = h.listener),
              _ !== i && n.isPropagationStopped())
            )
              break t;
            ((i = h), (n.currentTarget = O));
            try {
              i(n);
            } catch (B) {
              Du(B);
            }
            ((n.currentTarget = null), (i = _));
          }
      }
    }
  }
  function ht(t, e) {
    var a = e[tc];
    a === void 0 && (a = e[tc] = new Set());
    var l = t + "__bubble";
    a.has(l) || (nh(e, t, 2, !1), a.add(l));
  }
  function Xs(t, e, a) {
    var l = 0;
    (e && (l |= 4), nh(a, t, l, e));
  }
  var pi = "_reactListening" + Math.random().toString(36).slice(2);
  function Qs(t) {
    if (!t[pi]) {
      ((t[pi] = !0),
        Fo.forEach(function (a) {
          a !== "selectionchange" && (By.has(a) || Xs(a, !1, t), Xs(a, !0, t));
        }));
      var e = t.nodeType === 9 ? t : t.ownerDocument;
      e === null || e[pi] || ((e[pi] = !0), Xs("selectionchange", !1, e));
    }
  }
  function nh(t, e, a, l) {
    switch (Uh(e)) {
      case 2:
        var n = s0;
        break;
      case 8:
        n = o0;
        break;
      default:
        n = no;
    }
    ((a = n.bind(null, e, a, t)),
      (n = void 0),
      !oc || (e !== "touchstart" && e !== "touchmove" && e !== "wheel") || (n = !0),
      l
        ? n !== void 0
          ? t.addEventListener(e, a, { capture: !0, passive: n })
          : t.addEventListener(e, a, !0)
        : n !== void 0
          ? t.addEventListener(e, a, { passive: n })
          : t.addEventListener(e, a, !1));
  }
  function Vs(t, e, a, l, n) {
    var i = l;
    if ((e & 1) === 0 && (e & 2) === 0 && l !== null)
      t: for (;;) {
        if (l === null) return;
        var r = l.tag;
        if (r === 3 || r === 4) {
          var h = l.stateNode.containerInfo;
          if (h === n) break;
          if (r === 4)
            for (r = l.return; r !== null; ) {
              var _ = r.tag;
              if ((_ === 3 || _ === 4) && r.stateNode.containerInfo === n) return;
              r = r.return;
            }
          for (; h !== null; ) {
            if (((r = bl(h)), r === null)) return;
            if (((_ = r.tag), _ === 5 || _ === 6 || _ === 26 || _ === 27)) {
              l = i = r;
              continue t;
            }
            h = h.parentNode;
          }
        }
        l = l.return;
      }
    of(function () {
      var O = i,
        B = cc(a),
        q = [];
      t: {
        var x = jf.get(t);
        if (x !== void 0) {
          var C = Ou,
            F = t;
          switch (t) {
            case "keypress":
              if (Au(a) === 0) break t;
            case "keydown":
            case "keyup":
              C = zv;
              break;
            case "focusin":
              ((F = "focus"), (C = hc));
              break;
            case "focusout":
              ((F = "blur"), (C = hc));
              break;
            case "beforeblur":
            case "afterblur":
              C = hc;
              break;
            case "click":
              if (a.button === 2) break t;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              C = df;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              C = vv;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              C = Cv;
              break;
            case Uf:
            case Bf:
            case Nf:
              C = gv;
              break;
            case Hf:
              C = Lv;
              break;
            case "scroll":
            case "scrollend":
              C = hv;
              break;
            case "wheel":
              C = Bv;
              break;
            case "copy":
            case "cut":
            case "paste":
              C = bv;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              C = mf;
              break;
            case "toggle":
            case "beforetoggle":
              C = Hv;
          }
          var at = (e & 4) !== 0,
            xt = !at && (t === "scroll" || t === "scrollend"),
            E = at ? (x !== null ? x + "Capture" : null) : x;
          at = [];
          for (var R = O, z; R !== null; ) {
            var N = R;
            if (
              ((z = N.stateNode),
              (N = N.tag),
              (N !== 5 && N !== 26 && N !== 27) ||
                z === null ||
                E === null ||
                ((N = vn(R, E)), N != null && at.push(kn(R, N, z))),
              xt)
            )
              break;
            R = R.return;
          }
          0 < at.length && ((x = new C(x, F, null, a, B)), q.push({ event: x, listeners: at }));
        }
      }
      if ((e & 7) === 0) {
        t: {
          if (
            ((x = t === "mouseover" || t === "pointerover"),
            (C = t === "mouseout" || t === "pointerout"),
            x && a !== ic && (F = a.relatedTarget || a.fromElement) && (bl(F) || F[Sl]))
          )
            break t;
          if (
            (C || x) &&
            ((x =
              B.window === B
                ? B
                : (x = B.ownerDocument)
                  ? x.defaultView || x.parentWindow
                  : window),
            C
              ? ((F = a.relatedTarget || a.toElement),
                (C = O),
                (F = F ? bl(F) : null),
                F !== null &&
                  ((xt = d(F)), (at = F.tag), F !== xt || (at !== 5 && at !== 27 && at !== 6)) &&
                  (F = null))
              : ((C = null), (F = O)),
            C !== F)
          ) {
            if (
              ((at = df),
              (N = "onMouseLeave"),
              (E = "onMouseEnter"),
              (R = "mouse"),
              (t === "pointerout" || t === "pointerover") &&
                ((at = mf), (N = "onPointerLeave"), (E = "onPointerEnter"), (R = "pointer")),
              (xt = C == null ? x : mn(C)),
              (z = F == null ? x : mn(F)),
              (x = new at(N, R + "leave", C, a, B)),
              (x.target = xt),
              (x.relatedTarget = z),
              (N = null),
              bl(B) === O &&
                ((at = new at(E, R + "enter", F, a, B)),
                (at.target = z),
                (at.relatedTarget = xt),
                (N = at)),
              (xt = N),
              C && F)
            )
              e: {
                for (at = Ny, E = C, R = F, z = 0, N = E; N; N = at(N)) z++;
                N = 0;
                for (var tt = R; tt; tt = at(tt)) N++;
                for (; 0 < z - N; ) ((E = at(E)), z--);
                for (; 0 < N - z; ) ((R = at(R)), N--);
                for (; z--; ) {
                  if (E === R || (R !== null && E === R.alternate)) {
                    at = E;
                    break e;
                  }
                  ((E = at(E)), (R = at(R)));
                }
                at = null;
              }
            else at = null;
            (C !== null && uh(q, x, C, at, !1), F !== null && xt !== null && uh(q, xt, F, at, !0));
          }
        }
        t: {
          if (
            ((x = O ? mn(O) : window),
            (C = x.nodeName && x.nodeName.toLowerCase()),
            C === "select" || (C === "input" && x.type === "file"))
          )
            var bt = Mf;
          else if (bf(x))
            if (Tf) bt = Kv;
            else {
              bt = Vv;
              var $ = Qv;
            }
          else
            ((C = x.nodeName),
              !C || C.toLowerCase() !== "input" || (x.type !== "checkbox" && x.type !== "radio")
                ? O && uc(O.elementType) && (bt = Mf)
                : (bt = Zv));
          if (bt && (bt = bt(t, O))) {
            _f(q, bt, a, B);
            break t;
          }
          ($ && $(t, x, O),
            t === "focusout" &&
              O &&
              x.type === "number" &&
              O.memoizedProps.value != null &&
              nc(x, "number", x.value));
        }
        switch ((($ = O ? mn(O) : window), t)) {
          case "focusin":
            (bf($) || $.contentEditable === "true") && ((xl = $), (Sc = O), (Tn = null));
            break;
          case "focusout":
            Tn = Sc = xl = null;
            break;
          case "mousedown":
            bc = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            ((bc = !1), Df(q, a, B));
            break;
          case "selectionchange":
            if (kv) break;
          case "keydown":
          case "keyup":
            Df(q, a, B);
        }
        var st;
        if (vc)
          t: {
            switch (t) {
              case "compositionstart":
                var yt = "onCompositionStart";
                break t;
              case "compositionend":
                yt = "onCompositionEnd";
                break t;
              case "compositionupdate":
                yt = "onCompositionUpdate";
                break t;
            }
            yt = void 0;
          }
        else
          Ol
            ? gf(t, a) && (yt = "onCompositionEnd")
            : t === "keydown" && a.keyCode === 229 && (yt = "onCompositionStart");
        (yt &&
          (vf &&
            a.locale !== "ko" &&
            (Ol || yt !== "onCompositionStart"
              ? yt === "onCompositionEnd" && Ol && (st = ff())
              : ((ma = B), (fc = "value" in ma ? ma.value : ma.textContent), (Ol = !0))),
          ($ = gi(O, yt)),
          0 < $.length &&
            ((yt = new hf(yt, t, null, a, B)),
            q.push({ event: yt, listeners: $ }),
            st ? (yt.data = st) : ((st = Sf(a)), st !== null && (yt.data = st)))),
          (st = qv ? wv(t, a) : Yv(t, a)) &&
            ((yt = gi(O, "onBeforeInput")),
            0 < yt.length &&
              (($ = new hf("onBeforeInput", "beforeinput", null, a, B)),
              q.push({ event: $, listeners: yt }),
              ($.data = st))),
          Dy(q, t, O, a, B));
      }
      lh(q, e);
    });
  }
  function kn(t, e, a) {
    return { instance: t, listener: e, currentTarget: a };
  }
  function gi(t, e) {
    for (var a = e + "Capture", l = []; t !== null; ) {
      var n = t,
        i = n.stateNode;
      if (
        ((n = n.tag),
        (n !== 5 && n !== 26 && n !== 27) ||
          i === null ||
          ((n = vn(t, a)),
          n != null && l.unshift(kn(t, n, i)),
          (n = vn(t, e)),
          n != null && l.push(kn(t, n, i))),
        t.tag === 3)
      )
        return l;
      t = t.return;
    }
    return [];
  }
  function Ny(t) {
    if (t === null) return null;
    do t = t.return;
    while (t && t.tag !== 5 && t.tag !== 27);
    return t || null;
  }
  function uh(t, e, a, l, n) {
    for (var i = e._reactName, r = []; a !== null && a !== l; ) {
      var h = a,
        _ = h.alternate,
        O = h.stateNode;
      if (((h = h.tag), _ !== null && _ === l)) break;
      ((h !== 5 && h !== 26 && h !== 27) ||
        O === null ||
        ((_ = O),
        n
          ? ((O = vn(a, i)), O != null && r.unshift(kn(a, O, _)))
          : n || ((O = vn(a, i)), O != null && r.push(kn(a, O, _)))),
        (a = a.return));
    }
    r.length !== 0 && t.push({ event: e, listeners: r });
  }
  var Hy = /\r\n?/g,
    jy = /\u0000|\uFFFD/g;
  function ih(t) {
    return (typeof t == "string" ? t : "" + t)
      .replace(
        Hy,
        `
`,
      )
      .replace(jy, "");
  }
  function ch(t, e) {
    return ((e = ih(e)), ih(t) === e);
  }
  function Ot(t, e, a, l, n, i) {
    switch (a) {
      case "children":
        typeof l == "string"
          ? e === "body" || (e === "textarea" && l === "") || El(t, l)
          : (typeof l == "number" || typeof l == "bigint") && e !== "body" && El(t, "" + l);
        break;
      case "className":
        Mu(t, "class", l);
        break;
      case "tabIndex":
        Mu(t, "tabindex", l);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Mu(t, a, l);
        break;
      case "style":
        cf(t, l, i);
        break;
      case "data":
        if (e !== "object") {
          Mu(t, "data", l);
          break;
        }
      case "src":
      case "href":
        if (l === "" && (e !== "a" || a !== "href")) {
          t.removeAttribute(a);
          break;
        }
        if (l == null || typeof l == "function" || typeof l == "symbol" || typeof l == "boolean") {
          t.removeAttribute(a);
          break;
        }
        ((l = Ru("" + l)), t.setAttribute(a, l));
        break;
      case "action":
      case "formAction":
        if (typeof l == "function") {
          t.setAttribute(
            a,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')",
          );
          break;
        } else
          typeof i == "function" &&
            (a === "formAction"
              ? (e !== "input" && Ot(t, e, "name", n.name, n, null),
                Ot(t, e, "formEncType", n.formEncType, n, null),
                Ot(t, e, "formMethod", n.formMethod, n, null),
                Ot(t, e, "formTarget", n.formTarget, n, null))
              : (Ot(t, e, "encType", n.encType, n, null),
                Ot(t, e, "method", n.method, n, null),
                Ot(t, e, "target", n.target, n, null)));
        if (l == null || typeof l == "symbol" || typeof l == "boolean") {
          t.removeAttribute(a);
          break;
        }
        ((l = Ru("" + l)), t.setAttribute(a, l));
        break;
      case "onClick":
        l != null && (t.onclick = Je);
        break;
      case "onScroll":
        l != null && ht("scroll", t);
        break;
      case "onScrollEnd":
        l != null && ht("scrollend", t);
        break;
      case "dangerouslySetInnerHTML":
        if (l != null) {
          if (typeof l != "object" || !("__html" in l)) throw Error(o(61));
          if (((a = l.__html), a != null)) {
            if (n.children != null) throw Error(o(60));
            t.innerHTML = a;
          }
        }
        break;
      case "multiple":
        t.multiple = l && typeof l != "function" && typeof l != "symbol";
        break;
      case "muted":
        t.muted = l && typeof l != "function" && typeof l != "symbol";
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "defaultValue":
      case "defaultChecked":
      case "innerHTML":
      case "ref":
        break;
      case "autoFocus":
        break;
      case "xlinkHref":
        if (l == null || typeof l == "function" || typeof l == "boolean" || typeof l == "symbol") {
          t.removeAttribute("xlink:href");
          break;
        }
        ((a = Ru("" + l)), t.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", a));
        break;
      case "contentEditable":
      case "spellCheck":
      case "draggable":
      case "value":
      case "autoReverse":
      case "externalResourcesRequired":
      case "focusable":
      case "preserveAlpha":
        l != null && typeof l != "function" && typeof l != "symbol"
          ? t.setAttribute(a, "" + l)
          : t.removeAttribute(a);
        break;
      case "inert":
      case "allowFullScreen":
      case "async":
      case "autoPlay":
      case "controls":
      case "default":
      case "defer":
      case "disabled":
      case "disablePictureInPicture":
      case "disableRemotePlayback":
      case "formNoValidate":
      case "hidden":
      case "loop":
      case "noModule":
      case "noValidate":
      case "open":
      case "playsInline":
      case "readOnly":
      case "required":
      case "reversed":
      case "scoped":
      case "seamless":
      case "itemScope":
        l && typeof l != "function" && typeof l != "symbol"
          ? t.setAttribute(a, "")
          : t.removeAttribute(a);
        break;
      case "capture":
      case "download":
        l === !0
          ? t.setAttribute(a, "")
          : l !== !1 && l != null && typeof l != "function" && typeof l != "symbol"
            ? t.setAttribute(a, l)
            : t.removeAttribute(a);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        l != null && typeof l != "function" && typeof l != "symbol" && !isNaN(l) && 1 <= l
          ? t.setAttribute(a, l)
          : t.removeAttribute(a);
        break;
      case "rowSpan":
      case "start":
        l == null || typeof l == "function" || typeof l == "symbol" || isNaN(l)
          ? t.removeAttribute(a)
          : t.setAttribute(a, l);
        break;
      case "popover":
        (ht("beforetoggle", t), ht("toggle", t), _u(t, "popover", l));
        break;
      case "xlinkActuate":
        Ke(t, "http://www.w3.org/1999/xlink", "xlink:actuate", l);
        break;
      case "xlinkArcrole":
        Ke(t, "http://www.w3.org/1999/xlink", "xlink:arcrole", l);
        break;
      case "xlinkRole":
        Ke(t, "http://www.w3.org/1999/xlink", "xlink:role", l);
        break;
      case "xlinkShow":
        Ke(t, "http://www.w3.org/1999/xlink", "xlink:show", l);
        break;
      case "xlinkTitle":
        Ke(t, "http://www.w3.org/1999/xlink", "xlink:title", l);
        break;
      case "xlinkType":
        Ke(t, "http://www.w3.org/1999/xlink", "xlink:type", l);
        break;
      case "xmlBase":
        Ke(t, "http://www.w3.org/XML/1998/namespace", "xml:base", l);
        break;
      case "xmlLang":
        Ke(t, "http://www.w3.org/XML/1998/namespace", "xml:lang", l);
        break;
      case "xmlSpace":
        Ke(t, "http://www.w3.org/XML/1998/namespace", "xml:space", l);
        break;
      case "is":
        _u(t, "is", l);
        break;
      case "innerText":
      case "textContent":
        break;
      default:
        (!(2 < a.length) || (a[0] !== "o" && a[0] !== "O") || (a[1] !== "n" && a[1] !== "N")) &&
          ((a = rv.get(a) || a), _u(t, a, l));
    }
  }
  function Zs(t, e, a, l, n, i) {
    switch (a) {
      case "style":
        cf(t, l, i);
        break;
      case "dangerouslySetInnerHTML":
        if (l != null) {
          if (typeof l != "object" || !("__html" in l)) throw Error(o(61));
          if (((a = l.__html), a != null)) {
            if (n.children != null) throw Error(o(60));
            t.innerHTML = a;
          }
        }
        break;
      case "children":
        typeof l == "string"
          ? El(t, l)
          : (typeof l == "number" || typeof l == "bigint") && El(t, "" + l);
        break;
      case "onScroll":
        l != null && ht("scroll", t);
        break;
      case "onScrollEnd":
        l != null && ht("scrollend", t);
        break;
      case "onClick":
        l != null && (t.onclick = Je);
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "innerHTML":
      case "ref":
        break;
      case "innerText":
      case "textContent":
        break;
      default:
        if (!Po.hasOwnProperty(a))
          t: {
            if (
              a[0] === "o" &&
              a[1] === "n" &&
              ((n = a.endsWith("Capture")),
              (e = a.slice(2, n ? a.length - 7 : void 0)),
              (i = t[ne] || null),
              (i = i != null ? i[a] : null),
              typeof i == "function" && t.removeEventListener(e, i, n),
              typeof l == "function")
            ) {
              (typeof i != "function" &&
                i !== null &&
                (a in t ? (t[a] = null) : t.hasAttribute(a) && t.removeAttribute(a)),
                t.addEventListener(e, l, n));
              break t;
            }
            a in t ? (t[a] = l) : l === !0 ? t.setAttribute(a, "") : _u(t, a, l);
          }
    }
  }
  function It(t, e, a) {
    switch (e) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "img":
        (ht("error", t), ht("load", t));
        var l = !1,
          n = !1,
          i;
        for (i in a)
          if (a.hasOwnProperty(i)) {
            var r = a[i];
            if (r != null)
              switch (i) {
                case "src":
                  l = !0;
                  break;
                case "srcSet":
                  n = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(o(137, e));
                default:
                  Ot(t, e, i, r, a, null);
              }
          }
        (n && Ot(t, e, "srcSet", a.srcSet, a, null), l && Ot(t, e, "src", a.src, a, null));
        return;
      case "input":
        ht("invalid", t);
        var h = (i = r = n = null),
          _ = null,
          O = null;
        for (l in a)
          if (a.hasOwnProperty(l)) {
            var B = a[l];
            if (B != null)
              switch (l) {
                case "name":
                  n = B;
                  break;
                case "type":
                  r = B;
                  break;
                case "checked":
                  _ = B;
                  break;
                case "defaultChecked":
                  O = B;
                  break;
                case "value":
                  i = B;
                  break;
                case "defaultValue":
                  h = B;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (B != null) throw Error(o(137, e));
                  break;
                default:
                  Ot(t, e, l, B, a, null);
              }
          }
        af(t, i, h, _, O, r, n, !1);
        return;
      case "select":
        (ht("invalid", t), (l = r = i = null));
        for (n in a)
          if (a.hasOwnProperty(n) && ((h = a[n]), h != null))
            switch (n) {
              case "value":
                i = h;
                break;
              case "defaultValue":
                r = h;
                break;
              case "multiple":
                l = h;
              default:
                Ot(t, e, n, h, a, null);
            }
        ((e = i),
          (a = r),
          (t.multiple = !!l),
          e != null ? Rl(t, !!l, e, !1) : a != null && Rl(t, !!l, a, !0));
        return;
      case "textarea":
        (ht("invalid", t), (i = n = l = null));
        for (r in a)
          if (a.hasOwnProperty(r) && ((h = a[r]), h != null))
            switch (r) {
              case "value":
                l = h;
                break;
              case "defaultValue":
                n = h;
                break;
              case "children":
                i = h;
                break;
              case "dangerouslySetInnerHTML":
                if (h != null) throw Error(o(91));
                break;
              default:
                Ot(t, e, r, h, a, null);
            }
        nf(t, l, n, i);
        return;
      case "option":
        for (_ in a)
          a.hasOwnProperty(_) &&
            ((l = a[_]), l != null) &&
            (_ === "selected"
              ? (t.selected = l && typeof l != "function" && typeof l != "symbol")
              : Ot(t, e, _, l, a, null));
        return;
      case "dialog":
        (ht("beforetoggle", t), ht("toggle", t), ht("cancel", t), ht("close", t));
        break;
      case "iframe":
      case "object":
        ht("load", t);
        break;
      case "video":
      case "audio":
        for (l = 0; l < Jn.length; l++) ht(Jn[l], t);
        break;
      case "image":
        (ht("error", t), ht("load", t));
        break;
      case "details":
        ht("toggle", t);
        break;
      case "embed":
      case "source":
      case "link":
        (ht("error", t), ht("load", t));
      case "area":
      case "base":
      case "br":
      case "col":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "track":
      case "wbr":
      case "menuitem":
        for (O in a)
          if (a.hasOwnProperty(O) && ((l = a[O]), l != null))
            switch (O) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(o(137, e));
              default:
                Ot(t, e, O, l, a, null);
            }
        return;
      default:
        if (uc(e)) {
          for (B in a)
            a.hasOwnProperty(B) && ((l = a[B]), l !== void 0 && Zs(t, e, B, l, a, void 0));
          return;
        }
    }
    for (h in a) a.hasOwnProperty(h) && ((l = a[h]), l != null && Ot(t, e, h, l, a, null));
  }
  function qy(t, e, a, l) {
    switch (e) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "input":
        var n = null,
          i = null,
          r = null,
          h = null,
          _ = null,
          O = null,
          B = null;
        for (C in a) {
          var q = a[C];
          if (a.hasOwnProperty(C) && q != null)
            switch (C) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                _ = q;
              default:
                l.hasOwnProperty(C) || Ot(t, e, C, null, l, q);
            }
        }
        for (var x in l) {
          var C = l[x];
          if (((q = a[x]), l.hasOwnProperty(x) && (C != null || q != null)))
            switch (x) {
              case "type":
                i = C;
                break;
              case "name":
                n = C;
                break;
              case "checked":
                O = C;
                break;
              case "defaultChecked":
                B = C;
                break;
              case "value":
                r = C;
                break;
              case "defaultValue":
                h = C;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (C != null) throw Error(o(137, e));
                break;
              default:
                C !== q && Ot(t, e, x, C, l, q);
            }
        }
        lc(t, r, h, _, O, B, i, n);
        return;
      case "select":
        C = r = h = x = null;
        for (i in a)
          if (((_ = a[i]), a.hasOwnProperty(i) && _ != null))
            switch (i) {
              case "value":
                break;
              case "multiple":
                C = _;
              default:
                l.hasOwnProperty(i) || Ot(t, e, i, null, l, _);
            }
        for (n in l)
          if (((i = l[n]), (_ = a[n]), l.hasOwnProperty(n) && (i != null || _ != null)))
            switch (n) {
              case "value":
                x = i;
                break;
              case "defaultValue":
                h = i;
                break;
              case "multiple":
                r = i;
              default:
                i !== _ && Ot(t, e, n, i, l, _);
            }
        ((e = h),
          (a = r),
          (l = C),
          x != null
            ? Rl(t, !!a, x, !1)
            : !!l != !!a && (e != null ? Rl(t, !!a, e, !0) : Rl(t, !!a, a ? [] : "", !1)));
        return;
      case "textarea":
        C = x = null;
        for (h in a)
          if (((n = a[h]), a.hasOwnProperty(h) && n != null && !l.hasOwnProperty(h)))
            switch (h) {
              case "value":
                break;
              case "children":
                break;
              default:
                Ot(t, e, h, null, l, n);
            }
        for (r in l)
          if (((n = l[r]), (i = a[r]), l.hasOwnProperty(r) && (n != null || i != null)))
            switch (r) {
              case "value":
                x = n;
                break;
              case "defaultValue":
                C = n;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (n != null) throw Error(o(91));
                break;
              default:
                n !== i && Ot(t, e, r, n, l, i);
            }
        lf(t, x, C);
        return;
      case "option":
        for (var F in a)
          ((x = a[F]),
            a.hasOwnProperty(F) &&
              x != null &&
              !l.hasOwnProperty(F) &&
              (F === "selected" ? (t.selected = !1) : Ot(t, e, F, null, l, x)));
        for (_ in l)
          ((x = l[_]),
            (C = a[_]),
            l.hasOwnProperty(_) &&
              x !== C &&
              (x != null || C != null) &&
              (_ === "selected"
                ? (t.selected = x && typeof x != "function" && typeof x != "symbol")
                : Ot(t, e, _, x, l, C)));
        return;
      case "img":
      case "link":
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
      case "menuitem":
        for (var at in a)
          ((x = a[at]),
            a.hasOwnProperty(at) && x != null && !l.hasOwnProperty(at) && Ot(t, e, at, null, l, x));
        for (O in l)
          if (((x = l[O]), (C = a[O]), l.hasOwnProperty(O) && x !== C && (x != null || C != null)))
            switch (O) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (x != null) throw Error(o(137, e));
                break;
              default:
                Ot(t, e, O, x, l, C);
            }
        return;
      default:
        if (uc(e)) {
          for (var xt in a)
            ((x = a[xt]),
              a.hasOwnProperty(xt) &&
                x !== void 0 &&
                !l.hasOwnProperty(xt) &&
                Zs(t, e, xt, void 0, l, x));
          for (B in l)
            ((x = l[B]),
              (C = a[B]),
              !l.hasOwnProperty(B) ||
                x === C ||
                (x === void 0 && C === void 0) ||
                Zs(t, e, B, x, l, C));
          return;
        }
    }
    for (var E in a)
      ((x = a[E]),
        a.hasOwnProperty(E) && x != null && !l.hasOwnProperty(E) && Ot(t, e, E, null, l, x));
    for (q in l)
      ((x = l[q]),
        (C = a[q]),
        !l.hasOwnProperty(q) || x === C || (x == null && C == null) || Ot(t, e, q, x, l, C));
  }
  function sh(t) {
    switch (t) {
      case "css":
      case "script":
      case "font":
      case "img":
      case "image":
      case "input":
      case "link":
        return !0;
      default:
        return !1;
    }
  }
  function wy() {
    if (typeof performance.getEntriesByType == "function") {
      for (
        var t = 0, e = 0, a = performance.getEntriesByType("resource"), l = 0;
        l < a.length;
        l++
      ) {
        var n = a[l],
          i = n.transferSize,
          r = n.initiatorType,
          h = n.duration;
        if (i && h && sh(r)) {
          for (r = 0, h = n.responseEnd, l += 1; l < a.length; l++) {
            var _ = a[l],
              O = _.startTime;
            if (O > h) break;
            var B = _.transferSize,
              q = _.initiatorType;
            B && sh(q) && ((_ = _.responseEnd), (r += B * (_ < h ? 1 : (h - O) / (_ - O))));
          }
          if ((--l, (e += (8 * (i + r)) / (n.duration / 1e3)), t++, 10 < t)) break;
        }
      }
      if (0 < t) return e / t / 1e6;
    }
    return navigator.connection && ((t = navigator.connection.downlink), typeof t == "number")
      ? t
      : 5;
  }
  var Ks = null,
    Js = null;
  function Si(t) {
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  function oh(t) {
    switch (t) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function fh(t, e) {
    if (t === 0)
      switch (e) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
    return t === 1 && e === "foreignObject" ? 0 : t;
  }
  function ks(t, e) {
    return (
      t === "textarea" ||
      t === "noscript" ||
      typeof e.children == "string" ||
      typeof e.children == "number" ||
      typeof e.children == "bigint" ||
      (typeof e.dangerouslySetInnerHTML == "object" &&
        e.dangerouslySetInnerHTML !== null &&
        e.dangerouslySetInnerHTML.__html != null)
    );
  }
  var Ws = null;
  function Yy() {
    var t = window.event;
    return t && t.type === "popstate" ? (t === Ws ? !1 : ((Ws = t), !0)) : ((Ws = null), !1);
  }
  var rh = typeof setTimeout == "function" ? setTimeout : void 0,
    Gy = typeof clearTimeout == "function" ? clearTimeout : void 0,
    dh = typeof Promise == "function" ? Promise : void 0,
    Xy =
      typeof queueMicrotask == "function"
        ? queueMicrotask
        : typeof dh < "u"
          ? function (t) {
              return dh.resolve(null).then(t).catch(Qy);
            }
          : rh;
  function Qy(t) {
    setTimeout(function () {
      throw t;
    });
  }
  function Da(t) {
    return t === "head";
  }
  function hh(t, e) {
    var a = e,
      l = 0;
    do {
      var n = a.nextSibling;
      if ((t.removeChild(a), n && n.nodeType === 8))
        if (((a = n.data), a === "/$" || a === "/&")) {
          if (l === 0) {
            (t.removeChild(n), an(e));
            return;
          }
          l--;
        } else if (a === "$" || a === "$?" || a === "$~" || a === "$!" || a === "&") l++;
        else if (a === "html") Wn(t.ownerDocument.documentElement);
        else if (a === "head") {
          ((a = t.ownerDocument.head), Wn(a));
          for (var i = a.firstChild; i; ) {
            var r = i.nextSibling,
              h = i.nodeName;
            (i[hn] ||
              h === "SCRIPT" ||
              h === "STYLE" ||
              (h === "LINK" && i.rel.toLowerCase() === "stylesheet") ||
              a.removeChild(i),
              (i = r));
          }
        } else a === "body" && Wn(t.ownerDocument.body);
      a = n;
    } while (a);
    an(e);
  }
  function mh(t, e) {
    var a = t;
    t = 0;
    do {
      var l = a.nextSibling;
      if (
        (a.nodeType === 1
          ? e
            ? ((a._stashedDisplay = a.style.display), (a.style.display = "none"))
            : ((a.style.display = a._stashedDisplay || ""),
              a.getAttribute("style") === "" && a.removeAttribute("style"))
          : a.nodeType === 3 &&
            (e
              ? ((a._stashedText = a.nodeValue), (a.nodeValue = ""))
              : (a.nodeValue = a._stashedText || "")),
        l && l.nodeType === 8)
      )
        if (((a = l.data), a === "/$")) {
          if (t === 0) break;
          t--;
        } else (a !== "$" && a !== "$?" && a !== "$~" && a !== "$!") || t++;
      a = l;
    } while (a);
  }
  function Fs(t) {
    var e = t.firstChild;
    for (e && e.nodeType === 10 && (e = e.nextSibling); e; ) {
      var a = e;
      switch (((e = e.nextSibling), a.nodeName)) {
        case "HTML":
        case "HEAD":
        case "BODY":
          (Fs(a), ec(a));
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (a.rel.toLowerCase() === "stylesheet") continue;
      }
      t.removeChild(a);
    }
  }
  function Vy(t, e, a, l) {
    for (; t.nodeType === 1; ) {
      var n = a;
      if (t.nodeName.toLowerCase() !== e.toLowerCase()) {
        if (!l && (t.nodeName !== "INPUT" || t.type !== "hidden")) break;
      } else if (l) {
        if (!t[hn])
          switch (e) {
            case "meta":
              if (!t.hasAttribute("itemprop")) break;
              return t;
            case "link":
              if (
                ((i = t.getAttribute("rel")),
                i === "stylesheet" && t.hasAttribute("data-precedence"))
              )
                break;
              if (
                i !== n.rel ||
                t.getAttribute("href") !== (n.href == null || n.href === "" ? null : n.href) ||
                t.getAttribute("crossorigin") !== (n.crossOrigin == null ? null : n.crossOrigin) ||
                t.getAttribute("title") !== (n.title == null ? null : n.title)
              )
                break;
              return t;
            case "style":
              if (t.hasAttribute("data-precedence")) break;
              return t;
            case "script":
              if (
                ((i = t.getAttribute("src")),
                (i !== (n.src == null ? null : n.src) ||
                  t.getAttribute("type") !== (n.type == null ? null : n.type) ||
                  t.getAttribute("crossorigin") !==
                    (n.crossOrigin == null ? null : n.crossOrigin)) &&
                  i &&
                  t.hasAttribute("async") &&
                  !t.hasAttribute("itemprop"))
              )
                break;
              return t;
            default:
              return t;
          }
      } else if (e === "input" && t.type === "hidden") {
        var i = n.name == null ? null : "" + n.name;
        if (n.type === "hidden" && t.getAttribute("name") === i) return t;
      } else return t;
      if (((t = Ce(t.nextSibling)), t === null)) break;
    }
    return null;
  }
  function Zy(t, e, a) {
    if (e === "") return null;
    for (; t.nodeType !== 3; )
      if (
        ((t.nodeType !== 1 || t.nodeName !== "INPUT" || t.type !== "hidden") && !a) ||
        ((t = Ce(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function vh(t, e) {
    for (; t.nodeType !== 8; )
      if (
        ((t.nodeType !== 1 || t.nodeName !== "INPUT" || t.type !== "hidden") && !e) ||
        ((t = Ce(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function Ps(t) {
    return t.data === "$?" || t.data === "$~";
  }
  function $s(t) {
    return t.data === "$!" || (t.data === "$?" && t.ownerDocument.readyState !== "loading");
  }
  function Ky(t, e) {
    var a = t.ownerDocument;
    if (t.data === "$~") t._reactRetry = e;
    else if (t.data !== "$?" || a.readyState !== "loading") e();
    else {
      var l = function () {
        (e(), a.removeEventListener("DOMContentLoaded", l));
      };
      (a.addEventListener("DOMContentLoaded", l), (t._reactRetry = l));
    }
  }
  function Ce(t) {
    for (; t != null; t = t.nextSibling) {
      var e = t.nodeType;
      if (e === 1 || e === 3) break;
      if (e === 8) {
        if (
          ((e = t.data),
          e === "$" ||
            e === "$!" ||
            e === "$?" ||
            e === "$~" ||
            e === "&" ||
            e === "F!" ||
            e === "F")
        )
          break;
        if (e === "/$" || e === "/&") return null;
      }
    }
    return t;
  }
  var Is = null;
  function yh(t) {
    t = t.nextSibling;
    for (var e = 0; t; ) {
      if (t.nodeType === 8) {
        var a = t.data;
        if (a === "/$" || a === "/&") {
          if (e === 0) return Ce(t.nextSibling);
          e--;
        } else (a !== "$" && a !== "$!" && a !== "$?" && a !== "$~" && a !== "&") || e++;
      }
      t = t.nextSibling;
    }
    return null;
  }
  function ph(t) {
    t = t.previousSibling;
    for (var e = 0; t; ) {
      if (t.nodeType === 8) {
        var a = t.data;
        if (a === "$" || a === "$!" || a === "$?" || a === "$~" || a === "&") {
          if (e === 0) return t;
          e--;
        } else (a !== "/$" && a !== "/&") || e++;
      }
      t = t.previousSibling;
    }
    return null;
  }
  function gh(t, e, a) {
    switch (((e = Si(a)), t)) {
      case "html":
        if (((t = e.documentElement), !t)) throw Error(o(452));
        return t;
      case "head":
        if (((t = e.head), !t)) throw Error(o(453));
        return t;
      case "body":
        if (((t = e.body), !t)) throw Error(o(454));
        return t;
      default:
        throw Error(o(451));
    }
  }
  function Wn(t) {
    for (var e = t.attributes; e.length; ) t.removeAttributeNode(e[0]);
    ec(t);
  }
  var De = new Map(),
    Sh = new Set();
  function bi(t) {
    return typeof t.getRootNode == "function"
      ? t.getRootNode()
      : t.nodeType === 9
        ? t
        : t.ownerDocument;
  }
  var oa = G.d;
  G.d = { f: Jy, r: ky, D: Wy, C: Fy, L: Py, m: $y, X: t0, S: Iy, M: e0 };
  function Jy() {
    var t = oa.f(),
      e = ri();
    return t || e;
  }
  function ky(t) {
    var e = _l(t);
    e !== null && e.tag === 5 && e.type === "form" ? Hr(e) : oa.r(t);
  }
  var Il = typeof document > "u" ? null : document;
  function bh(t, e, a) {
    var l = Il;
    if (l && typeof e == "string" && e) {
      var n = Te(e);
      ((n = 'link[rel="' + t + '"][href="' + n + '"]'),
        typeof a == "string" && (n += '[crossorigin="' + a + '"]'),
        Sh.has(n) ||
          (Sh.add(n),
          (t = { rel: t, crossOrigin: a, href: e }),
          l.querySelector(n) === null &&
            ((e = l.createElement("link")), It(e, "link", t), Jt(e), l.head.appendChild(e))));
    }
  }
  function Wy(t) {
    (oa.D(t), bh("dns-prefetch", t, null));
  }
  function Fy(t, e) {
    (oa.C(t, e), bh("preconnect", t, e));
  }
  function Py(t, e, a) {
    oa.L(t, e, a);
    var l = Il;
    if (l && t && e) {
      var n = 'link[rel="preload"][as="' + Te(e) + '"]';
      e === "image" && a && a.imageSrcSet
        ? ((n += '[imagesrcset="' + Te(a.imageSrcSet) + '"]'),
          typeof a.imageSizes == "string" && (n += '[imagesizes="' + Te(a.imageSizes) + '"]'))
        : (n += '[href="' + Te(t) + '"]');
      var i = n;
      switch (e) {
        case "style":
          i = tn(t);
          break;
        case "script":
          i = en(t);
      }
      De.has(i) ||
        ((t = g(
          { rel: "preload", href: e === "image" && a && a.imageSrcSet ? void 0 : t, as: e },
          a,
        )),
        De.set(i, t),
        l.querySelector(n) !== null ||
          (e === "style" && l.querySelector(Fn(i))) ||
          (e === "script" && l.querySelector(Pn(i))) ||
          ((e = l.createElement("link")), It(e, "link", t), Jt(e), l.head.appendChild(e)));
    }
  }
  function $y(t, e) {
    oa.m(t, e);
    var a = Il;
    if (a && t) {
      var l = e && typeof e.as == "string" ? e.as : "script",
        n = 'link[rel="modulepreload"][as="' + Te(l) + '"][href="' + Te(t) + '"]',
        i = n;
      switch (l) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          i = en(t);
      }
      if (
        !De.has(i) &&
        ((t = g({ rel: "modulepreload", href: t }, e)), De.set(i, t), a.querySelector(n) === null)
      ) {
        switch (l) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (a.querySelector(Pn(i))) return;
        }
        ((l = a.createElement("link")), It(l, "link", t), Jt(l), a.head.appendChild(l));
      }
    }
  }
  function Iy(t, e, a) {
    oa.S(t, e, a);
    var l = Il;
    if (l && t) {
      var n = Ml(l).hoistableStyles,
        i = tn(t);
      e = e || "default";
      var r = n.get(i);
      if (!r) {
        var h = { loading: 0, preload: null };
        if ((r = l.querySelector(Fn(i)))) h.loading = 5;
        else {
          ((t = g({ rel: "stylesheet", href: t, "data-precedence": e }, a)),
            (a = De.get(i)) && to(t, a));
          var _ = (r = l.createElement("link"));
          (Jt(_),
            It(_, "link", t),
            (_._p = new Promise(function (O, B) {
              ((_.onload = O), (_.onerror = B));
            })),
            _.addEventListener("load", function () {
              h.loading |= 1;
            }),
            _.addEventListener("error", function () {
              h.loading |= 2;
            }),
            (h.loading |= 4),
            _i(r, e, l));
        }
        ((r = { type: "stylesheet", instance: r, count: 1, state: h }), n.set(i, r));
      }
    }
  }
  function t0(t, e) {
    oa.X(t, e);
    var a = Il;
    if (a && t) {
      var l = Ml(a).hoistableScripts,
        n = en(t),
        i = l.get(n);
      i ||
        ((i = a.querySelector(Pn(n))),
        i ||
          ((t = g({ src: t, async: !0 }, e)),
          (e = De.get(n)) && eo(t, e),
          (i = a.createElement("script")),
          Jt(i),
          It(i, "link", t),
          a.head.appendChild(i)),
        (i = { type: "script", instance: i, count: 1, state: null }),
        l.set(n, i));
    }
  }
  function e0(t, e) {
    oa.M(t, e);
    var a = Il;
    if (a && t) {
      var l = Ml(a).hoistableScripts,
        n = en(t),
        i = l.get(n);
      i ||
        ((i = a.querySelector(Pn(n))),
        i ||
          ((t = g({ src: t, async: !0, type: "module" }, e)),
          (e = De.get(n)) && eo(t, e),
          (i = a.createElement("script")),
          Jt(i),
          It(i, "link", t),
          a.head.appendChild(i)),
        (i = { type: "script", instance: i, count: 1, state: null }),
        l.set(n, i));
    }
  }
  function _h(t, e, a, l) {
    var n = (n = ot.current) ? bi(n) : null;
    if (!n) throw Error(o(446));
    switch (t) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof a.precedence == "string" && typeof a.href == "string"
          ? ((e = tn(a.href)),
            (a = Ml(n).hoistableStyles),
            (l = a.get(e)),
            l || ((l = { type: "style", instance: null, count: 0, state: null }), a.set(e, l)),
            l)
          : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (
          a.rel === "stylesheet" &&
          typeof a.href == "string" &&
          typeof a.precedence == "string"
        ) {
          t = tn(a.href);
          var i = Ml(n).hoistableStyles,
            r = i.get(t);
          if (
            (r ||
              ((n = n.ownerDocument || n),
              (r = {
                type: "stylesheet",
                instance: null,
                count: 0,
                state: { loading: 0, preload: null },
              }),
              i.set(t, r),
              (i = n.querySelector(Fn(t))) && !i._p && ((r.instance = i), (r.state.loading = 5)),
              De.has(t) ||
                ((a = {
                  rel: "preload",
                  as: "style",
                  href: a.href,
                  crossOrigin: a.crossOrigin,
                  integrity: a.integrity,
                  media: a.media,
                  hrefLang: a.hrefLang,
                  referrerPolicy: a.referrerPolicy,
                }),
                De.set(t, a),
                i || a0(n, t, a, r.state))),
            e && l === null)
          )
            throw Error(o(528, ""));
          return r;
        }
        if (e && l !== null) throw Error(o(529, ""));
        return null;
      case "script":
        return (
          (e = a.async),
          (a = a.src),
          typeof a == "string" && e && typeof e != "function" && typeof e != "symbol"
            ? ((e = en(a)),
              (a = Ml(n).hoistableScripts),
              (l = a.get(e)),
              l || ((l = { type: "script", instance: null, count: 0, state: null }), a.set(e, l)),
              l)
            : { type: "void", instance: null, count: 0, state: null }
        );
      default:
        throw Error(o(444, t));
    }
  }
  function tn(t) {
    return 'href="' + Te(t) + '"';
  }
  function Fn(t) {
    return 'link[rel="stylesheet"][' + t + "]";
  }
  function Mh(t) {
    return g({}, t, { "data-precedence": t.precedence, precedence: null });
  }
  function a0(t, e, a, l) {
    t.querySelector('link[rel="preload"][as="style"][' + e + "]")
      ? (l.loading = 1)
      : ((e = t.createElement("link")),
        (l.preload = e),
        e.addEventListener("load", function () {
          return (l.loading |= 1);
        }),
        e.addEventListener("error", function () {
          return (l.loading |= 2);
        }),
        It(e, "link", a),
        Jt(e),
        t.head.appendChild(e));
  }
  function en(t) {
    return '[src="' + Te(t) + '"]';
  }
  function Pn(t) {
    return "script[async]" + t;
  }
  function Th(t, e, a) {
    if ((e.count++, e.instance === null))
      switch (e.type) {
        case "style":
          var l = t.querySelector('style[data-href~="' + Te(a.href) + '"]');
          if (l) return ((e.instance = l), Jt(l), l);
          var n = g({}, a, {
            "data-href": a.href,
            "data-precedence": a.precedence,
            href: null,
            precedence: null,
          });
          return (
            (l = (t.ownerDocument || t).createElement("style")),
            Jt(l),
            It(l, "style", n),
            _i(l, a.precedence, t),
            (e.instance = l)
          );
        case "stylesheet":
          n = tn(a.href);
          var i = t.querySelector(Fn(n));
          if (i) return ((e.state.loading |= 4), (e.instance = i), Jt(i), i);
          ((l = Mh(a)),
            (n = De.get(n)) && to(l, n),
            (i = (t.ownerDocument || t).createElement("link")),
            Jt(i));
          var r = i;
          return (
            (r._p = new Promise(function (h, _) {
              ((r.onload = h), (r.onerror = _));
            })),
            It(i, "link", l),
            (e.state.loading |= 4),
            _i(i, a.precedence, t),
            (e.instance = i)
          );
        case "script":
          return (
            (i = en(a.src)),
            (n = t.querySelector(Pn(i)))
              ? ((e.instance = n), Jt(n), n)
              : ((l = a),
                (n = De.get(i)) && ((l = g({}, a)), eo(l, n)),
                (t = t.ownerDocument || t),
                (n = t.createElement("script")),
                Jt(n),
                It(n, "link", l),
                t.head.appendChild(n),
                (e.instance = n))
          );
        case "void":
          return null;
        default:
          throw Error(o(443, e.type));
      }
    else
      e.type === "stylesheet" &&
        (e.state.loading & 4) === 0 &&
        ((l = e.instance), (e.state.loading |= 4), _i(l, a.precedence, t));
    return e.instance;
  }
  function _i(t, e, a) {
    for (
      var l = a.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),
        n = l.length ? l[l.length - 1] : null,
        i = n,
        r = 0;
      r < l.length;
      r++
    ) {
      var h = l[r];
      if (h.dataset.precedence === e) i = h;
      else if (i !== n) break;
    }
    i
      ? i.parentNode.insertBefore(t, i.nextSibling)
      : ((e = a.nodeType === 9 ? a.head : a), e.insertBefore(t, e.firstChild));
  }
  function to(t, e) {
    (t.crossOrigin == null && (t.crossOrigin = e.crossOrigin),
      t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy),
      t.title == null && (t.title = e.title));
  }
  function eo(t, e) {
    (t.crossOrigin == null && (t.crossOrigin = e.crossOrigin),
      t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy),
      t.integrity == null && (t.integrity = e.integrity));
  }
  var Mi = null;
  function Rh(t, e, a) {
    if (Mi === null) {
      var l = new Map(),
        n = (Mi = new Map());
      n.set(a, l);
    } else ((n = Mi), (l = n.get(a)), l || ((l = new Map()), n.set(a, l)));
    if (l.has(t)) return l;
    for (l.set(t, null), a = a.getElementsByTagName(t), n = 0; n < a.length; n++) {
      var i = a[n];
      if (
        !(i[hn] || i[Wt] || (t === "link" && i.getAttribute("rel") === "stylesheet")) &&
        i.namespaceURI !== "http://www.w3.org/2000/svg"
      ) {
        var r = i.getAttribute(e) || "";
        r = t + r;
        var h = l.get(r);
        h ? h.push(i) : l.set(r, [i]);
      }
    }
    return l;
  }
  function Eh(t, e, a) {
    ((t = t.ownerDocument || t),
      t.head.insertBefore(a, e === "title" ? t.querySelector("head > title") : null));
  }
  function l0(t, e, a) {
    if (a === 1 || e.itemProp != null) return !1;
    switch (t) {
      case "meta":
      case "title":
        return !0;
      case "style":
        if (typeof e.precedence != "string" || typeof e.href != "string" || e.href === "") break;
        return !0;
      case "link":
        if (
          typeof e.rel != "string" ||
          typeof e.href != "string" ||
          e.href === "" ||
          e.onLoad ||
          e.onError
        )
          break;
        return e.rel === "stylesheet"
          ? ((t = e.disabled), typeof e.precedence == "string" && t == null)
          : !0;
      case "script":
        if (
          e.async &&
          typeof e.async != "function" &&
          typeof e.async != "symbol" &&
          !e.onLoad &&
          !e.onError &&
          e.src &&
          typeof e.src == "string"
        )
          return !0;
    }
    return !1;
  }
  function Ah(t) {
    return !(t.type === "stylesheet" && (t.state.loading & 3) === 0);
  }
  function n0(t, e, a, l) {
    if (
      a.type === "stylesheet" &&
      (typeof l.media != "string" || matchMedia(l.media).matches !== !1) &&
      (a.state.loading & 4) === 0
    ) {
      if (a.instance === null) {
        var n = tn(l.href),
          i = e.querySelector(Fn(n));
        if (i) {
          ((e = i._p),
            e !== null &&
              typeof e == "object" &&
              typeof e.then == "function" &&
              (t.count++, (t = Ti.bind(t)), e.then(t, t)),
            (a.state.loading |= 4),
            (a.instance = i),
            Jt(i));
          return;
        }
        ((i = e.ownerDocument || e),
          (l = Mh(l)),
          (n = De.get(n)) && to(l, n),
          (i = i.createElement("link")),
          Jt(i));
        var r = i;
        ((r._p = new Promise(function (h, _) {
          ((r.onload = h), (r.onerror = _));
        })),
          It(i, "link", l),
          (a.instance = i));
      }
      (t.stylesheets === null && (t.stylesheets = new Map()),
        t.stylesheets.set(a, e),
        (e = a.state.preload) &&
          (a.state.loading & 3) === 0 &&
          (t.count++,
          (a = Ti.bind(t)),
          e.addEventListener("load", a),
          e.addEventListener("error", a)));
    }
  }
  var ao = 0;
  function u0(t, e) {
    return (
      t.stylesheets && t.count === 0 && Ei(t, t.stylesheets),
      0 < t.count || 0 < t.imgCount
        ? function (a) {
            var l = setTimeout(function () {
              if ((t.stylesheets && Ei(t, t.stylesheets), t.unsuspend)) {
                var i = t.unsuspend;
                ((t.unsuspend = null), i());
              }
            }, 6e4 + e);
            0 < t.imgBytes && ao === 0 && (ao = 62500 * wy());
            var n = setTimeout(
              function () {
                if (
                  ((t.waitingForImages = !1),
                  t.count === 0 && (t.stylesheets && Ei(t, t.stylesheets), t.unsuspend))
                ) {
                  var i = t.unsuspend;
                  ((t.unsuspend = null), i());
                }
              },
              (t.imgBytes > ao ? 50 : 800) + e,
            );
            return (
              (t.unsuspend = a),
              function () {
                ((t.unsuspend = null), clearTimeout(l), clearTimeout(n));
              }
            );
          }
        : null
    );
  }
  function Ti() {
    if ((this.count--, this.count === 0 && (this.imgCount === 0 || !this.waitingForImages))) {
      if (this.stylesheets) Ei(this, this.stylesheets);
      else if (this.unsuspend) {
        var t = this.unsuspend;
        ((this.unsuspend = null), t());
      }
    }
  }
  var Ri = null;
  function Ei(t, e) {
    ((t.stylesheets = null),
      t.unsuspend !== null &&
        (t.count++, (Ri = new Map()), e.forEach(i0, t), (Ri = null), Ti.call(t)));
  }
  function i0(t, e) {
    if (!(e.state.loading & 4)) {
      var a = Ri.get(t);
      if (a) var l = a.get(null);
      else {
        ((a = new Map()), Ri.set(t, a));
        for (
          var n = t.querySelectorAll("link[data-precedence],style[data-precedence]"), i = 0;
          i < n.length;
          i++
        ) {
          var r = n[i];
          (r.nodeName === "LINK" || r.getAttribute("media") !== "not all") &&
            (a.set(r.dataset.precedence, r), (l = r));
        }
        l && a.set(null, l);
      }
      ((n = e.instance),
        (r = n.getAttribute("data-precedence")),
        (i = a.get(r) || l),
        i === l && a.set(null, n),
        a.set(r, n),
        this.count++,
        (l = Ti.bind(this)),
        n.addEventListener("load", l),
        n.addEventListener("error", l),
        i
          ? i.parentNode.insertBefore(n, i.nextSibling)
          : ((t = t.nodeType === 9 ? t.head : t), t.insertBefore(n, t.firstChild)),
        (e.state.loading |= 4));
    }
  }
  var $n = {
    $$typeof: X,
    Provider: null,
    Consumer: null,
    _currentValue: et,
    _currentValue2: et,
    _threadCount: 0,
  };
  function c0(t, e, a, l, n, i, r, h, _) {
    ((this.tag = 1),
      (this.containerInfo = t),
      (this.pingCache = this.current = this.pendingChildren = null),
      (this.timeoutHandle = -1),
      (this.callbackNode =
        this.next =
        this.pendingContext =
        this.context =
        this.cancelPendingCommit =
          null),
      (this.callbackPriority = 0),
      (this.expirationTimes = Pi(-1)),
      (this.entangledLanes =
        this.shellSuspendCounter =
        this.errorRecoveryDisabledLanes =
        this.expiredLanes =
        this.warmLanes =
        this.pingedLanes =
        this.suspendedLanes =
        this.pendingLanes =
          0),
      (this.entanglements = Pi(0)),
      (this.hiddenUpdates = Pi(null)),
      (this.identifierPrefix = l),
      (this.onUncaughtError = n),
      (this.onCaughtError = i),
      (this.onRecoverableError = r),
      (this.pooledCache = null),
      (this.pooledCacheLanes = 0),
      (this.formState = _),
      (this.incompleteTransitions = new Map()));
  }
  function zh(t, e, a, l, n, i, r, h, _, O, B, q) {
    return (
      (t = new c0(t, e, a, r, _, O, B, q, h)),
      (e = 1),
      i === !0 && (e |= 24),
      (i = ve(3, null, null, e)),
      (t.current = i),
      (i.stateNode = t),
      (e = Nc()),
      e.refCount++,
      (t.pooledCache = e),
      e.refCount++,
      (i.memoizedState = { element: l, isDehydrated: a, cache: e }),
      wc(i),
      t
    );
  }
  function Oh(t) {
    return t ? ((t = Ll), t) : Ll;
  }
  function xh(t, e, a, l, n, i) {
    ((n = Oh(n)),
      l.context === null ? (l.context = n) : (l.pendingContext = n),
      (l = ba(e)),
      (l.payload = { element: a }),
      (i = i === void 0 ? null : i),
      i !== null && (l.callback = i),
      (a = _a(t, l, e)),
      a !== null && (fe(a, t, e), Cn(a, t, e)));
  }
  function Ch(t, e) {
    if (((t = t.memoizedState), t !== null && t.dehydrated !== null)) {
      var a = t.retryLane;
      t.retryLane = a !== 0 && a < e ? a : e;
    }
  }
  function lo(t, e) {
    (Ch(t, e), (t = t.alternate) && Ch(t, e));
  }
  function Dh(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = Ja(t, 67108864);
      (e !== null && fe(e, t, 67108864), lo(t, 67108864));
    }
  }
  function Lh(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = be();
      e = $i(e);
      var a = Ja(t, e);
      (a !== null && fe(a, t, e), lo(t, e));
    }
  }
  var Ai = !0;
  function s0(t, e, a, l) {
    var n = U.T;
    U.T = null;
    var i = G.p;
    try {
      ((G.p = 2), no(t, e, a, l));
    } finally {
      ((G.p = i), (U.T = n));
    }
  }
  function o0(t, e, a, l) {
    var n = U.T;
    U.T = null;
    var i = G.p;
    try {
      ((G.p = 8), no(t, e, a, l));
    } finally {
      ((G.p = i), (U.T = n));
    }
  }
  function no(t, e, a, l) {
    if (Ai) {
      var n = uo(l);
      if (n === null) (Vs(t, e, l, zi, a), Bh(t, l));
      else if (r0(n, t, e, a, l)) l.stopPropagation();
      else if ((Bh(t, l), e & 4 && -1 < f0.indexOf(t))) {
        for (; n !== null; ) {
          var i = _l(n);
          if (i !== null)
            switch (i.tag) {
              case 3:
                if (((i = i.stateNode), i.current.memoizedState.isDehydrated)) {
                  var r = Xa(i.pendingLanes);
                  if (r !== 0) {
                    var h = i;
                    for (h.pendingLanes |= 2, h.entangledLanes |= 2; r; ) {
                      var _ = 1 << (31 - he(r));
                      ((h.entanglements[1] |= _), (r &= ~_));
                    }
                    (Xe(i), (Tt & 6) === 0 && ((oi = rt() + 500), Kn(0)));
                  }
                }
                break;
              case 31:
              case 13:
                ((h = Ja(i, 2)), h !== null && fe(h, i, 2), ri(), lo(i, 2));
            }
          if (((i = uo(l)), i === null && Vs(t, e, l, zi, a), i === n)) break;
          n = i;
        }
        n !== null && l.stopPropagation();
      } else Vs(t, e, l, null, a);
    }
  }
  function uo(t) {
    return ((t = cc(t)), io(t));
  }
  var zi = null;
  function io(t) {
    if (((zi = null), (t = bl(t)), t !== null)) {
      var e = d(t);
      if (e === null) t = null;
      else {
        var a = e.tag;
        if (a === 13) {
          if (((t = v(e)), t !== null)) return t;
          t = null;
        } else if (a === 31) {
          if (((t = p(e)), t !== null)) return t;
          t = null;
        } else if (a === 3) {
          if (e.stateNode.current.memoizedState.isDehydrated)
            return e.tag === 3 ? e.stateNode.containerInfo : null;
          t = null;
        } else e !== t && (t = null);
      }
    }
    return ((zi = t), null);
  }
  function Uh(t) {
    switch (t) {
      case "beforetoggle":
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "resize":
      case "seeked":
      case "submit":
      case "toggle":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 2;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "scroll":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 8;
      case "message":
        switch (te()) {
          case qe:
            return 2;
          case vu:
            return 8;
          case yu:
          case Fm:
            return 32;
          case Xo:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var co = !1,
    La = null,
    Ua = null,
    Ba = null,
    In = new Map(),
    tu = new Map(),
    Na = [],
    f0 =
      "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
        " ",
      );
  function Bh(t, e) {
    switch (t) {
      case "focusin":
      case "focusout":
        La = null;
        break;
      case "dragenter":
      case "dragleave":
        Ua = null;
        break;
      case "mouseover":
      case "mouseout":
        Ba = null;
        break;
      case "pointerover":
      case "pointerout":
        In.delete(e.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        tu.delete(e.pointerId);
    }
  }
  function eu(t, e, a, l, n, i) {
    return t === null || t.nativeEvent !== i
      ? ((t = {
          blockedOn: e,
          domEventName: a,
          eventSystemFlags: l,
          nativeEvent: i,
          targetContainers: [n],
        }),
        e !== null && ((e = _l(e)), e !== null && Dh(e)),
        t)
      : ((t.eventSystemFlags |= l),
        (e = t.targetContainers),
        n !== null && e.indexOf(n) === -1 && e.push(n),
        t);
  }
  function r0(t, e, a, l, n) {
    switch (e) {
      case "focusin":
        return ((La = eu(La, t, e, a, l, n)), !0);
      case "dragenter":
        return ((Ua = eu(Ua, t, e, a, l, n)), !0);
      case "mouseover":
        return ((Ba = eu(Ba, t, e, a, l, n)), !0);
      case "pointerover":
        var i = n.pointerId;
        return (In.set(i, eu(In.get(i) || null, t, e, a, l, n)), !0);
      case "gotpointercapture":
        return ((i = n.pointerId), tu.set(i, eu(tu.get(i) || null, t, e, a, l, n)), !0);
    }
    return !1;
  }
  function Nh(t) {
    var e = bl(t.target);
    if (e !== null) {
      var a = d(e);
      if (a !== null) {
        if (((e = a.tag), e === 13)) {
          if (((e = v(a)), e !== null)) {
            ((t.blockedOn = e),
              ko(t.priority, function () {
                Lh(a);
              }));
            return;
          }
        } else if (e === 31) {
          if (((e = p(a)), e !== null)) {
            ((t.blockedOn = e),
              ko(t.priority, function () {
                Lh(a);
              }));
            return;
          }
        } else if (e === 3 && a.stateNode.current.memoizedState.isDehydrated) {
          t.blockedOn = a.tag === 3 ? a.stateNode.containerInfo : null;
          return;
        }
      }
    }
    t.blockedOn = null;
  }
  function Oi(t) {
    if (t.blockedOn !== null) return !1;
    for (var e = t.targetContainers; 0 < e.length; ) {
      var a = uo(t.nativeEvent);
      if (a === null) {
        a = t.nativeEvent;
        var l = new a.constructor(a.type, a);
        ((ic = l), a.target.dispatchEvent(l), (ic = null));
      } else return ((e = _l(a)), e !== null && Dh(e), (t.blockedOn = a), !1);
      e.shift();
    }
    return !0;
  }
  function Hh(t, e, a) {
    Oi(t) && a.delete(e);
  }
  function d0() {
    ((co = !1),
      La !== null && Oi(La) && (La = null),
      Ua !== null && Oi(Ua) && (Ua = null),
      Ba !== null && Oi(Ba) && (Ba = null),
      In.forEach(Hh),
      tu.forEach(Hh));
  }
  function xi(t, e) {
    t.blockedOn === e &&
      ((t.blockedOn = null),
      co || ((co = !0), u.unstable_scheduleCallback(u.unstable_NormalPriority, d0)));
  }
  var Ci = null;
  function jh(t) {
    Ci !== t &&
      ((Ci = t),
      u.unstable_scheduleCallback(u.unstable_NormalPriority, function () {
        Ci === t && (Ci = null);
        for (var e = 0; e < t.length; e += 3) {
          var a = t[e],
            l = t[e + 1],
            n = t[e + 2];
          if (typeof l != "function") {
            if (io(l || a) === null) continue;
            break;
          }
          var i = _l(a);
          i !== null &&
            (t.splice(e, 3),
            (e -= 3),
            us(i, { pending: !0, data: n, method: a.method, action: l }, l, n));
        }
      }));
  }
  function an(t) {
    function e(_) {
      return xi(_, t);
    }
    (La !== null && xi(La, t),
      Ua !== null && xi(Ua, t),
      Ba !== null && xi(Ba, t),
      In.forEach(e),
      tu.forEach(e));
    for (var a = 0; a < Na.length; a++) {
      var l = Na[a];
      l.blockedOn === t && (l.blockedOn = null);
    }
    for (; 0 < Na.length && ((a = Na[0]), a.blockedOn === null); )
      (Nh(a), a.blockedOn === null && Na.shift());
    if (((a = (t.ownerDocument || t).$$reactFormReplay), a != null))
      for (l = 0; l < a.length; l += 3) {
        var n = a[l],
          i = a[l + 1],
          r = n[ne] || null;
        if (typeof i == "function") r || jh(a);
        else if (r) {
          var h = null;
          if (i && i.hasAttribute("formAction")) {
            if (((n = i), (r = i[ne] || null))) h = r.formAction;
            else if (io(n) !== null) continue;
          } else h = r.action;
          (typeof h == "function" ? (a[l + 1] = h) : (a.splice(l, 3), (l -= 3)), jh(a));
        }
      }
  }
  function qh() {
    function t(i) {
      i.canIntercept &&
        i.info === "react-transition" &&
        i.intercept({
          handler: function () {
            return new Promise(function (r) {
              return (n = r);
            });
          },
          focusReset: "manual",
          scroll: "manual",
        });
    }
    function e() {
      (n !== null && (n(), (n = null)), l || setTimeout(a, 20));
    }
    function a() {
      if (!l && !navigation.transition) {
        var i = navigation.currentEntry;
        i &&
          i.url != null &&
          navigation.navigate(i.url, {
            state: i.getState(),
            info: "react-transition",
            history: "replace",
          });
      }
    }
    if (typeof navigation == "object") {
      var l = !1,
        n = null;
      return (
        navigation.addEventListener("navigate", t),
        navigation.addEventListener("navigatesuccess", e),
        navigation.addEventListener("navigateerror", e),
        setTimeout(a, 100),
        function () {
          ((l = !0),
            navigation.removeEventListener("navigate", t),
            navigation.removeEventListener("navigatesuccess", e),
            navigation.removeEventListener("navigateerror", e),
            n !== null && (n(), (n = null)));
        }
      );
    }
  }
  function so(t) {
    this._internalRoot = t;
  }
  ((Di.prototype.render = so.prototype.render =
    function (t) {
      var e = this._internalRoot;
      if (e === null) throw Error(o(409));
      var a = e.current,
        l = be();
      xh(a, l, t, e, null, null);
    }),
    (Di.prototype.unmount = so.prototype.unmount =
      function () {
        var t = this._internalRoot;
        if (t !== null) {
          this._internalRoot = null;
          var e = t.containerInfo;
          (xh(t.current, 2, null, t, null, null), ri(), (e[Sl] = null));
        }
      }));
  function Di(t) {
    this._internalRoot = t;
  }
  Di.prototype.unstable_scheduleHydration = function (t) {
    if (t) {
      var e = Jo();
      t = { blockedOn: null, target: t, priority: e };
      for (var a = 0; a < Na.length && e !== 0 && e < Na[a].priority; a++);
      (Na.splice(a, 0, t), a === 0 && Nh(t));
    }
  };
  var wh = s.version;
  if (wh !== "19.2.4") throw Error(o(527, wh, "19.2.4"));
  G.findDOMNode = function (t) {
    var e = t._reactInternals;
    if (e === void 0)
      throw typeof t.render == "function"
        ? Error(o(188))
        : ((t = Object.keys(t).join(",")), Error(o(268, t)));
    return ((t = m(e)), (t = t !== null ? S(t) : null), (t = t === null ? null : t.stateNode), t);
  };
  var h0 = {
    bundleType: 0,
    version: "19.2.4",
    rendererPackageName: "react-dom",
    currentDispatcherRef: U,
    reconcilerVersion: "19.2.4",
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Li = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Li.isDisabled && Li.supportsFiber)
      try {
        ((fn = Li.inject(h0)), (de = Li));
      } catch {}
  }
  return (
    (lu.createRoot = function (t, e) {
      if (!f(t)) throw Error(o(299));
      var a = !1,
        l = "",
        n = Kr,
        i = Jr,
        r = kr;
      return (
        e != null &&
          (e.unstable_strictMode === !0 && (a = !0),
          e.identifierPrefix !== void 0 && (l = e.identifierPrefix),
          e.onUncaughtError !== void 0 && (n = e.onUncaughtError),
          e.onCaughtError !== void 0 && (i = e.onCaughtError),
          e.onRecoverableError !== void 0 && (r = e.onRecoverableError)),
        (e = zh(t, 1, !1, null, null, a, l, null, n, i, r, qh)),
        (t[Sl] = e.current),
        Qs(t),
        new so(e)
      );
    }),
    (lu.hydrateRoot = function (t, e, a) {
      if (!f(t)) throw Error(o(299));
      var l = !1,
        n = "",
        i = Kr,
        r = Jr,
        h = kr,
        _ = null;
      return (
        a != null &&
          (a.unstable_strictMode === !0 && (l = !0),
          a.identifierPrefix !== void 0 && (n = a.identifierPrefix),
          a.onUncaughtError !== void 0 && (i = a.onUncaughtError),
          a.onCaughtError !== void 0 && (r = a.onCaughtError),
          a.onRecoverableError !== void 0 && (h = a.onRecoverableError),
          a.formState !== void 0 && (_ = a.formState)),
        (e = zh(t, 1, !0, e, a ?? null, l, n, _, i, r, h, qh)),
        (e.context = Oh(null)),
        (a = e.current),
        (l = be()),
        (l = $i(l)),
        (n = ba(l)),
        (n.callback = null),
        _a(a, n, l),
        (a = l),
        (e.current.lanes = a),
        dn(e, a),
        Xe(e),
        (t[Sl] = e.current),
        Qs(t),
        new Di(e)
      );
    }),
    (lu.version = "19.2.4"),
    lu
  );
}
var Wh;
function M0() {
  if (Wh) return ro.exports;
  Wh = 1;
  function u() {
    if (
      !(
        typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" ||
        typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"
      )
    )
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(u);
      } catch (s) {
        console.error(s);
      }
  }
  return (u(), (ro.exports = _0()), ro.exports);
}
var T0 = M0();
const R0 = _m(T0);
var Ui = typeof window < "u" ? nt.useLayoutEffect : nt.useEffect;
function yo(u) {
  const s = nt.useRef({ value: u, prev: null }),
    c = s.current.value;
  return (u !== c && (s.current = { value: u, prev: c }), s.current.prev);
}
function E0(u, s, c = {}, o = {}) {
  nt.useEffect(() => {
    if (!u.current || o.disabled || typeof IntersectionObserver != "function") return;
    const f = new IntersectionObserver(([d]) => {
      s(d);
    }, c);
    return (
      f.observe(u.current),
      () => {
        f.disconnect();
      }
    );
  }, [s, c, o.disabled, u]);
}
function A0(u) {
  const s = nt.useRef(null);
  return (nt.useImperativeHandle(u, () => s.current, []), s);
}
var z0 = !1;
function ou(u) {
  return u[u.length - 1];
}
function O0(u) {
  return typeof u == "function";
}
function qa(u, s) {
  return O0(u) ? u(s) : u;
}
var x0 = Object.prototype.hasOwnProperty,
  Fh = Object.prototype.propertyIsEnumerable,
  C0 = () => Object.create(null),
  il = (u, s) => cl(u, s, C0);
function cl(u, s, c = () => ({}), o = 0) {
  if (u === s) return u;
  if (o > 500) return s;
  const f = s,
    d = Ih(u) && Ih(f);
  if (!d && !(Yi(u) && Yi(f))) return f;
  const v = d ? u : Ph(u);
  if (!v) return f;
  const p = d ? f : Ph(f);
  if (!p) return f;
  const y = v.length,
    m = p.length,
    S = d ? new Array(m) : c();
  let g = 0;
  for (let b = 0; b < m; b++) {
    const M = d ? b : p[b],
      A = u[M],
      L = f[M];
    if (A === L) {
      ((S[M] = A), (d ? b < y : x0.call(u, M)) && g++);
      continue;
    }
    if (A === null || L === null || typeof A != "object" || typeof L != "object") {
      S[M] = L;
      continue;
    }
    const H = cl(A, L, c, o + 1);
    ((S[M] = H), H === A && g++);
  }
  return y === m && g === y ? u : S;
}
function Ph(u) {
  const s = Object.getOwnPropertyNames(u);
  for (const f of s) if (!Fh.call(u, f)) return !1;
  const c = Object.getOwnPropertySymbols(u);
  if (c.length === 0) return s;
  const o = s;
  for (const f of c) {
    if (!Fh.call(u, f)) return !1;
    o.push(f);
  }
  return o;
}
function Yi(u) {
  if (!$h(u)) return !1;
  const s = u.constructor;
  if (typeof s > "u") return !0;
  const c = s.prototype;
  return !(!$h(c) || !c.hasOwnProperty("isPrototypeOf"));
}
function $h(u) {
  return Object.prototype.toString.call(u) === "[object Object]";
}
function Ih(u) {
  return Array.isArray(u) && u.length === Object.keys(u).length;
}
function fl(u, s, c) {
  if (u === s) return !0;
  if (typeof u != typeof s) return !1;
  if (Array.isArray(u) && Array.isArray(s)) {
    if (u.length !== s.length) return !1;
    for (let o = 0, f = u.length; o < f; o++) if (!fl(u[o], s[o], c)) return !1;
    return !0;
  }
  if (Yi(u) && Yi(s)) {
    const o = c?.ignoreUndefined ?? !0;
    if (c?.partial) {
      for (const v in s) if ((!o || s[v] !== void 0) && !fl(u[v], s[v], c)) return !1;
      return !0;
    }
    let f = 0;
    if (!o) f = Object.keys(u).length;
    else for (const v in u) u[v] !== void 0 && f++;
    let d = 0;
    for (const v in s) if ((!o || s[v] !== void 0) && (d++, d > f || !fl(u[v], s[v], c))) return !1;
    return f === d;
  }
  return !1;
}
function cn(u) {
  let s, c;
  const o = new Promise((f, d) => {
    ((s = f), (c = d));
  });
  return (
    (o.status = "pending"),
    (o.resolve = (f) => {
      ((o.status = "resolved"), (o.value = f), s(f), u?.(f));
    }),
    (o.reject = (f) => {
      ((o.status = "rejected"), c(f));
    }),
    o
  );
}
function fu(u) {
  return !!(u && typeof u == "object" && typeof u.then == "function");
}
function D0(u) {
  return u.replace(/[\x00-\x1f\x7f]/g, "");
}
function tm(u) {
  let s;
  try {
    s = decodeURI(u);
  } catch {
    s = u.replaceAll(/%[0-9A-F]{2}/gi, (c) => {
      try {
        return decodeURI(c);
      } catch {
        return c;
      }
    });
  }
  return D0(s);
}
var L0 = ["http:", "https:", "mailto:", "tel:"];
function Gi(u, s) {
  if (!u) return !1;
  try {
    const c = new URL(u);
    return !s.has(c.protocol);
  } catch {
    return !1;
  }
}
function nu(u) {
  if (!u) return { path: u, handledProtocolRelativeURL: !1 };
  if (!/[%\\\x00-\x1f\x7f]/.test(u) && !u.startsWith("//"))
    return { path: u, handledProtocolRelativeURL: !1 };
  const s = /%25|%5C/gi;
  let c = 0,
    o = "",
    f;
  for (; (f = s.exec(u)) !== null; ) ((o += tm(u.slice(c, f.index)) + f[0]), (c = s.lastIndex));
  o = o + tm(c ? u.slice(c) : u);
  let d = !1;
  return (
    o.startsWith("//") && ((d = !0), (o = "/" + o.replace(/^\/+/, ""))),
    { path: o, handledProtocolRelativeURL: d }
  );
}
function U0(u) {
  return /\s|[^\u0000-\u007F]/.test(u) ? u.replace(/\s|[^\u0000-\u007F]/gu, encodeURIComponent) : u;
}
function B0(u, s) {
  if (u === s) return !0;
  if (u.length !== s.length) return !1;
  for (let c = 0; c < u.length; c++) if (u[c] !== s[c]) return !1;
  return !0;
}
function fa() {
  throw new Error("Invariant failed");
}
function ru(u) {
  const s = new Map();
  let c, o;
  const f = (d) => {
    d.next &&
      (d.prev
        ? ((d.prev.next = d.next),
          (d.next.prev = d.prev),
          (d.next = void 0),
          o && ((o.next = d), (d.prev = o)))
        : ((d.next.prev = void 0),
          (c = d.next),
          (d.next = void 0),
          o && ((d.prev = o), (o.next = d))),
      (o = d));
  };
  return {
    get(d) {
      const v = s.get(d);
      if (v) return (f(v), v.value);
    },
    set(d, v) {
      if (s.size >= u && c) {
        const y = c;
        (s.delete(y.key),
          y.next && ((c = y.next), (y.next.prev = void 0)),
          y === o && (o = void 0));
      }
      const p = s.get(d);
      if (p) ((p.value = v), f(p));
      else {
        const y = { key: d, value: v, prev: o };
        (o && (o.next = y), (o = y), c || (c = y), s.set(d, y));
      }
    },
    clear() {
      (s.clear(), (c = void 0), (o = void 0));
    },
  };
}
var sl = 4,
  Tm = 5;
function N0(u) {
  const s = u.indexOf("{");
  if (s === -1) return null;
  const c = u.indexOf("}", s);
  return c === -1 || s + 1 >= u.length ? null : [s, c];
}
function No(u, s, c = new Uint16Array(6)) {
  const o = u.indexOf("/", s),
    f = o === -1 ? u.length : o,
    d = u.substring(s, f);
  if (!d || !d.includes("$"))
    return ((c[0] = 0), (c[1] = s), (c[2] = s), (c[3] = f), (c[4] = f), (c[5] = f), c);
  if (d === "$") {
    const p = u.length;
    return ((c[0] = 2), (c[1] = s), (c[2] = s), (c[3] = p), (c[4] = p), (c[5] = p), c);
  }
  if (d.charCodeAt(0) === 36)
    return ((c[0] = 1), (c[1] = s), (c[2] = s + 1), (c[3] = f), (c[4] = f), (c[5] = f), c);
  const v = N0(d);
  if (v) {
    const [p, y] = v,
      m = d.charCodeAt(p + 1);
    if (m === 45) {
      if (p + 2 < d.length && d.charCodeAt(p + 2) === 36) {
        const S = p + 3,
          g = y;
        if (S < g)
          return (
            (c[0] = 3),
            (c[1] = s + p),
            (c[2] = s + S),
            (c[3] = s + g),
            (c[4] = s + y + 1),
            (c[5] = f),
            c
          );
      }
    } else if (m === 36) {
      const S = p + 1,
        g = p + 2;
      return g === y
        ? ((c[0] = 2),
          (c[1] = s + p),
          (c[2] = s + S),
          (c[3] = s + g),
          (c[4] = s + y + 1),
          (c[5] = u.length),
          c)
        : ((c[0] = 1),
          (c[1] = s + p),
          (c[2] = s + g),
          (c[3] = s + y),
          (c[4] = s + y + 1),
          (c[5] = f),
          c);
    }
  }
  return ((c[0] = 0), (c[1] = s), (c[2] = s), (c[3] = f), (c[4] = f), (c[5] = f), c);
}
function Ji(u, s, c, o, f, d, v) {
  v?.(c);
  let p = o;
  {
    const y = c.fullPath ?? c.from,
      m = y.length,
      S = c.options?.caseSensitive ?? u,
      g = !!(c.options?.params?.parse && c.options?.skipRouteOnParseError?.params);
    for (; p < m; ) {
      const M = No(y, p, s);
      let A;
      const L = p,
        H = M[5];
      switch (((p = H + 1), d++, M[0])) {
        case 0: {
          const D = y.substring(M[2], M[3]);
          if (S) {
            const Y = f.static?.get(D);
            if (Y) A = Y;
            else {
              f.static ??= new Map();
              const X = ol(c.fullPath ?? c.from);
              ((X.parent = f), (X.depth = d), (A = X), f.static.set(D, X));
            }
          } else {
            const Y = D.toLowerCase(),
              X = f.staticInsensitive?.get(Y);
            if (X) A = X;
            else {
              f.staticInsensitive ??= new Map();
              const V = ol(c.fullPath ?? c.from);
              ((V.parent = f), (V.depth = d), (A = V), f.staticInsensitive.set(Y, V));
            }
          }
          break;
        }
        case 1: {
          const D = y.substring(L, M[1]),
            Y = y.substring(M[4], H),
            X = S && !!(D || Y),
            V = D ? (X ? D : D.toLowerCase()) : void 0,
            k = Y ? (X ? Y : Y.toLowerCase()) : void 0,
            W =
              !g &&
              f.dynamic?.find(
                (w) =>
                  !w.skipOnParamError && w.caseSensitive === X && w.prefix === V && w.suffix === k,
              );
          if (W) A = W;
          else {
            const w = go(1, c.fullPath ?? c.from, X, V, k);
            ((A = w), (w.depth = d), (w.parent = f), (f.dynamic ??= []), f.dynamic.push(w));
          }
          break;
        }
        case 3: {
          const D = y.substring(L, M[1]),
            Y = y.substring(M[4], H),
            X = S && !!(D || Y),
            V = D ? (X ? D : D.toLowerCase()) : void 0,
            k = Y ? (X ? Y : Y.toLowerCase()) : void 0,
            W =
              !g &&
              f.optional?.find(
                (w) =>
                  !w.skipOnParamError && w.caseSensitive === X && w.prefix === V && w.suffix === k,
              );
          if (W) A = W;
          else {
            const w = go(3, c.fullPath ?? c.from, X, V, k);
            ((A = w), (w.parent = f), (w.depth = d), (f.optional ??= []), f.optional.push(w));
          }
          break;
        }
        case 2: {
          const D = y.substring(L, M[1]),
            Y = y.substring(M[4], H),
            X = S && !!(D || Y),
            V = D ? (X ? D : D.toLowerCase()) : void 0,
            k = Y ? (X ? Y : Y.toLowerCase()) : void 0,
            W = go(2, c.fullPath ?? c.from, X, V, k);
          ((A = W), (W.parent = f), (W.depth = d), (f.wildcard ??= []), f.wildcard.push(W));
        }
      }
      f = A;
    }
    if (g && c.children && !c.isRoot && c.id && c.id.charCodeAt(c.id.lastIndexOf("/") + 1) === 95) {
      const M = ol(c.fullPath ?? c.from);
      ((M.kind = Tm),
        (M.parent = f),
        d++,
        (M.depth = d),
        (f.pathless ??= []),
        f.pathless.push(M),
        (f = M));
    }
    const b = (c.path || !c.children) && !c.isRoot;
    if (b && y.endsWith("/")) {
      const M = ol(c.fullPath ?? c.from);
      ((M.kind = sl), (M.parent = f), d++, (M.depth = d), (f.index = M), (f = M));
    }
    ((f.parse = c.options?.params?.parse ?? null),
      (f.skipOnParamError = g),
      (f.parsingPriority = c.options?.skipRouteOnParseError?.priority ?? 0),
      b && !f.route && ((f.route = c), (f.fullPath = c.fullPath ?? c.from)));
  }
  if (c.children) for (const y of c.children) Ji(u, s, y, p, f, d, v);
}
function po(u, s) {
  if (u.skipOnParamError && !s.skipOnParamError) return -1;
  if (!u.skipOnParamError && s.skipOnParamError) return 1;
  if (u.skipOnParamError && s.skipOnParamError && (u.parsingPriority || s.parsingPriority))
    return s.parsingPriority - u.parsingPriority;
  if (u.prefix && s.prefix && u.prefix !== s.prefix) {
    if (u.prefix.startsWith(s.prefix)) return -1;
    if (s.prefix.startsWith(u.prefix)) return 1;
  }
  if (u.suffix && s.suffix && u.suffix !== s.suffix) {
    if (u.suffix.endsWith(s.suffix)) return -1;
    if (s.suffix.endsWith(u.suffix)) return 1;
  }
  return u.prefix && !s.prefix
    ? -1
    : !u.prefix && s.prefix
      ? 1
      : u.suffix && !s.suffix
        ? -1
        : !u.suffix && s.suffix
          ? 1
          : u.caseSensitive && !s.caseSensitive
            ? -1
            : !u.caseSensitive && s.caseSensitive
              ? 1
              : 0;
}
function ja(u) {
  if (u.pathless) for (const s of u.pathless) ja(s);
  if (u.static) for (const s of u.static.values()) ja(s);
  if (u.staticInsensitive) for (const s of u.staticInsensitive.values()) ja(s);
  if (u.dynamic?.length) {
    u.dynamic.sort(po);
    for (const s of u.dynamic) ja(s);
  }
  if (u.optional?.length) {
    u.optional.sort(po);
    for (const s of u.optional) ja(s);
  }
  if (u.wildcard?.length) {
    u.wildcard.sort(po);
    for (const s of u.wildcard) ja(s);
  }
}
function ol(u) {
  return {
    kind: 0,
    depth: 0,
    pathless: null,
    index: null,
    static: null,
    staticInsensitive: null,
    dynamic: null,
    optional: null,
    wildcard: null,
    route: null,
    fullPath: u,
    parent: null,
    parse: null,
    skipOnParamError: !1,
    parsingPriority: 0,
  };
}
function go(u, s, c, o, f) {
  return {
    kind: u,
    depth: 0,
    pathless: null,
    index: null,
    static: null,
    staticInsensitive: null,
    dynamic: null,
    optional: null,
    wildcard: null,
    route: null,
    fullPath: s,
    parent: null,
    parse: null,
    skipOnParamError: !1,
    parsingPriority: 0,
    caseSensitive: c,
    prefix: o,
    suffix: f,
  };
}
function H0(u, s) {
  const c = ol("/"),
    o = new Uint16Array(6);
  for (const f of u) Ji(!1, o, f, 1, c, 0);
  (ja(c), (s.masksTree = c), (s.flatCache = ru(1e3)));
}
function j0(u, s) {
  u ||= "/";
  const c = s.flatCache.get(u);
  if (c) return c;
  const o = Ho(u, s.masksTree);
  return (s.flatCache.set(u, o), o);
}
function q0(u, s, c, o, f) {
  ((u ||= "/"), (o ||= "/"));
  const d = s ? `case\0${u}` : u;
  let v = f.singleCache.get(d);
  return (
    v || ((v = ol("/")), Ji(s, new Uint16Array(6), { from: u }, 1, v, 0), f.singleCache.set(d, v)),
    Ho(o, v, c)
  );
}
function w0(u, s, c = !1) {
  const o = c ? u : `nofuzz\0${u}`,
    f = s.matchCache.get(o);
  if (f !== void 0) return f;
  u ||= "/";
  let d;
  try {
    d = Ho(u, s.segmentTree, c);
  } catch (v) {
    if (v instanceof URIError) d = null;
    else throw v;
  }
  return (d && (d.branch = X0(d.route)), s.matchCache.set(o, d), d);
}
function Y0(u) {
  return u === "/" ? u : u.replace(/\/{1,}$/, "");
}
function G0(u, s = !1, c) {
  const o = ol(u.fullPath),
    f = new Uint16Array(6),
    d = {},
    v = {};
  let p = 0;
  return (
    Ji(s, f, u, 1, o, 0, (y) => {
      if ((c?.(y, p), y.id in d && fa(), (d[y.id] = y), p !== 0 && y.path)) {
        const m = Y0(y.fullPath);
        (!v[m] || y.fullPath.endsWith("/")) && (v[m] = y);
      }
      p++;
    }),
    ja(o),
    {
      processedTree: {
        segmentTree: o,
        singleCache: ru(1e3),
        matchCache: ru(1e3),
        flatCache: null,
        masksTree: null,
      },
      routesById: d,
      routesByPath: v,
    }
  );
}
function Ho(u, s, c = !1) {
  const o = u.split("/"),
    f = V0(u, o, s, c);
  if (!f) return null;
  const [d] = Rm(u, o, f);
  return { route: f.node.route, rawParams: d, parsedParams: f.parsedParams };
}
function Rm(u, s, c) {
  const o = Q0(c.node);
  let f = null;
  const d = Object.create(null);
  let v = c.extract?.part ?? 0,
    p = c.extract?.node ?? 0,
    y = c.extract?.path ?? 0,
    m = c.extract?.segment ?? 0;
  for (; p < o.length; v++, p++, y++, m++) {
    const S = o[p];
    if (S.kind === sl) break;
    if (S.kind === Tm) {
      (m--, v--, y--);
      continue;
    }
    const g = s[v],
      b = y;
    if ((g && (y += g.length), S.kind === 1)) {
      f ??= c.node.fullPath.split("/");
      const M = f[m],
        A = S.prefix?.length ?? 0;
      if (M.charCodeAt(A) === 123) {
        const L = S.suffix?.length ?? 0,
          H = M.substring(A + 2, M.length - L - 1),
          D = g.substring(A, g.length - L);
        d[H] = decodeURIComponent(D);
      } else {
        const L = M.substring(1);
        d[L] = decodeURIComponent(g);
      }
    } else if (S.kind === 3) {
      if (c.skipped & (1 << p)) {
        (v--, (y = b - 1));
        continue;
      }
      f ??= c.node.fullPath.split("/");
      const M = f[m],
        A = S.prefix?.length ?? 0,
        L = S.suffix?.length ?? 0,
        H = M.substring(A + 3, M.length - L - 1),
        D = S.suffix || S.prefix ? g.substring(A, g.length - L) : g;
      D && (d[H] = decodeURIComponent(D));
    } else if (S.kind === 2) {
      const M = S,
        A = u.substring(b + (M.prefix?.length ?? 0), u.length - (M.suffix?.length ?? 0)),
        L = decodeURIComponent(A);
      ((d["*"] = L), (d._splat = L));
      break;
    }
  }
  return (
    c.rawParams && Object.assign(d, c.rawParams), [d, { part: v, node: p, path: y, segment: m }]
  );
}
function X0(u) {
  const s = [u];
  for (; u.parentRoute; ) ((u = u.parentRoute), s.push(u));
  return (s.reverse(), s);
}
function Q0(u) {
  const s = Array(u.depth + 1);
  do ((s[u.depth] = u), (u = u.parent));
  while (u);
  return s;
}
function V0(u, s, c, o) {
  if (u === "/" && c.index) return { node: c.index, skipped: 0 };
  const f = !ou(s),
    d = f && u !== "/",
    v = s.length - (f ? 1 : 0),
    p = [{ node: c, index: 1, skipped: 0, depth: 1, statics: 1, dynamics: 0, optionals: 0 }];
  let y = null,
    m = null,
    S = null;
  for (; p.length; ) {
    const g = p.pop(),
      { node: b, index: M, skipped: A, depth: L, statics: H, dynamics: D, optionals: Y } = g;
    let { extract: X, rawParams: V, parsedParams: k } = g;
    if (b.skipOnParamError) {
      if (!So(u, s, g)) continue;
      ((V = g.rawParams), (X = g.extract), (k = g.parsedParams));
    }
    o && b.route && b.kind !== sl && uu(m, g) && (m = g);
    const W = M === v;
    if (
      W &&
      (b.route && !d && uu(S, g) && (S = g), !b.optional && !b.wildcard && !b.index && !b.pathless)
    )
      continue;
    const w = W ? void 0 : s[M];
    let J;
    if (W && b.index) {
      const K = {
        node: b.index,
        index: M,
        skipped: A,
        depth: L + 1,
        statics: H,
        dynamics: D,
        optionals: Y,
        extract: X,
        rawParams: V,
        parsedParams: k,
      };
      let lt = !0;
      if ((b.index.skipOnParamError && (So(u, s, K) || (lt = !1)), lt)) {
        if (H === v && !D && !Y && !A) return K;
        uu(S, K) && (S = K);
      }
    }
    if (b.wildcard && uu(y, g))
      for (const K of b.wildcard) {
        const { prefix: lt, suffix: P } = K;
        if (lt && (W || !(K.caseSensitive ? w : (J ??= w.toLowerCase())).startsWith(lt))) continue;
        if (P) {
          if (W) continue;
          const pt = s.slice(M).join("/").slice(-P.length);
          if ((K.caseSensitive ? pt : pt.toLowerCase()) !== P) continue;
        }
        const ft = {
          node: K,
          index: v,
          skipped: A,
          depth: L,
          statics: H,
          dynamics: D,
          optionals: Y,
          extract: X,
          rawParams: V,
          parsedParams: k,
        };
        if (!(K.skipOnParamError && !So(u, s, ft))) {
          y = ft;
          break;
        }
      }
    if (b.optional) {
      const K = A | (1 << L),
        lt = L + 1;
      for (let P = b.optional.length - 1; P >= 0; P--) {
        const ft = b.optional[P];
        p.push({
          node: ft,
          index: M,
          skipped: K,
          depth: lt,
          statics: H,
          dynamics: D,
          optionals: Y,
          extract: X,
          rawParams: V,
          parsedParams: k,
        });
      }
      if (!W)
        for (let P = b.optional.length - 1; P >= 0; P--) {
          const ft = b.optional[P],
            { prefix: pt, suffix: Ht } = ft;
          if (pt || Ht) {
            const At = ft.caseSensitive ? w : (J ??= w.toLowerCase());
            if ((pt && !At.startsWith(pt)) || (Ht && !At.endsWith(Ht))) continue;
          }
          p.push({
            node: ft,
            index: M + 1,
            skipped: A,
            depth: lt,
            statics: H,
            dynamics: D,
            optionals: Y + 1,
            extract: X,
            rawParams: V,
            parsedParams: k,
          });
        }
    }
    if (!W && b.dynamic && w)
      for (let K = b.dynamic.length - 1; K >= 0; K--) {
        const lt = b.dynamic[K],
          { prefix: P, suffix: ft } = lt;
        if (P || ft) {
          const pt = lt.caseSensitive ? w : (J ??= w.toLowerCase());
          if ((P && !pt.startsWith(P)) || (ft && !pt.endsWith(ft))) continue;
        }
        p.push({
          node: lt,
          index: M + 1,
          skipped: A,
          depth: L + 1,
          statics: H,
          dynamics: D + 1,
          optionals: Y,
          extract: X,
          rawParams: V,
          parsedParams: k,
        });
      }
    if (!W && b.staticInsensitive) {
      const K = b.staticInsensitive.get((J ??= w.toLowerCase()));
      K &&
        p.push({
          node: K,
          index: M + 1,
          skipped: A,
          depth: L + 1,
          statics: H + 1,
          dynamics: D,
          optionals: Y,
          extract: X,
          rawParams: V,
          parsedParams: k,
        });
    }
    if (!W && b.static) {
      const K = b.static.get(w);
      K &&
        p.push({
          node: K,
          index: M + 1,
          skipped: A,
          depth: L + 1,
          statics: H + 1,
          dynamics: D,
          optionals: Y,
          extract: X,
          rawParams: V,
          parsedParams: k,
        });
    }
    if (b.pathless) {
      const K = L + 1;
      for (let lt = b.pathless.length - 1; lt >= 0; lt--) {
        const P = b.pathless[lt];
        p.push({
          node: P,
          index: M,
          skipped: A,
          depth: K,
          statics: H,
          dynamics: D,
          optionals: Y,
          extract: X,
          rawParams: V,
          parsedParams: k,
        });
      }
    }
  }
  if (S && y) return uu(y, S) ? S : y;
  if (S) return S;
  if (y) return y;
  if (o && m) {
    let g = m.index;
    for (let M = 0; M < m.index; M++) g += s[M].length;
    const b = g === u.length ? "/" : u.slice(g);
    return ((m.rawParams ??= Object.create(null)), (m.rawParams["**"] = decodeURIComponent(b)), m);
  }
  return null;
}
function So(u, s, c) {
  try {
    const [o, f] = Rm(u, s, c);
    ((c.rawParams = o), (c.extract = f));
    const d = c.node.parse(o);
    return ((c.parsedParams = Object.assign(Object.create(null), c.parsedParams, d)), !0);
  } catch {
    return null;
  }
}
function uu(u, s) {
  return u
    ? s.statics > u.statics ||
        (s.statics === u.statics &&
          (s.dynamics > u.dynamics ||
            (s.dynamics === u.dynamics &&
              (s.optionals > u.optionals ||
                (s.optionals === u.optionals &&
                  ((s.node.kind === sl) > (u.node.kind === sl) ||
                    ((s.node.kind === sl) == (u.node.kind === sl) && s.depth > u.depth)))))))
    : !0;
}
function Hi(u) {
  return jo(u.filter((s) => s !== void 0).join("/"));
}
function jo(u) {
  return u.replace(/\/{2,}/g, "/");
}
function Em(u) {
  return u === "/" ? u : u.replace(/^\/{1,}/, "");
}
function Ya(u) {
  const s = u.length;
  return s > 1 && u[s - 1] === "/" ? u.replace(/\/{1,}$/, "") : u;
}
function Am(u) {
  return Ya(Em(u));
}
function Xi(u, s) {
  return u?.endsWith("/") && u !== "/" && u !== `${s}/` ? u.slice(0, -1) : u;
}
function Z0(u, s, c) {
  return Xi(u, c) === Xi(s, c);
}
function K0({ base: u, to: s, trailingSlash: c = "never", cache: o }) {
  const f = s.startsWith("/"),
    d = !f && s === ".";
  let v;
  if (o) {
    v = f ? s : d ? u : u + "\0" + s;
    const g = o.get(v);
    if (g) return g;
  }
  let p;
  if (d) p = u.split("/");
  else if (f) p = s.split("/");
  else {
    for (p = u.split("/"); p.length > 1 && ou(p) === ""; ) p.pop();
    const g = s.split("/");
    for (let b = 0, M = g.length; b < M; b++) {
      const A = g[b];
      A === ""
        ? b
          ? b === M - 1 && p.push(A)
          : (p = [A])
        : A === ".."
          ? p.pop()
          : A === "." || p.push(A);
    }
  }
  p.length > 1 && (ou(p) === "" ? c === "never" && p.pop() : c === "always" && p.push(""));
  let y,
    m = "";
  for (let g = 0; g < p.length; g++) {
    g > 0 && (m += "/");
    const b = p[g];
    if (!b) continue;
    y = No(b, 0, y);
    const M = y[0];
    if (M === 0) {
      m += b;
      continue;
    }
    const A = y[5],
      L = b.substring(0, y[1]),
      H = b.substring(y[4], A),
      D = b.substring(y[2], y[3]);
    M === 1
      ? (m += L || H ? `${L}{$${D}}${H}` : `$${D}`)
      : M === 2
        ? (m += L || H ? `${L}{$}${H}` : "$")
        : (m += `${L}{-$${D}}${H}`);
  }
  m = jo(m);
  const S = m || "/";
  return (v && o && o.set(v, S), S);
}
function J0(u) {
  const s = new Map(u.map((f) => [encodeURIComponent(f), f])),
    c = Array.from(s.keys())
      .map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|"),
    o = new RegExp(c, "g");
  return (f) => f.replace(o, (d) => s.get(d) ?? d);
}
function bo(u, s, c) {
  const o = s[u];
  return typeof o != "string"
    ? o
    : u === "_splat"
      ? /^[a-zA-Z0-9\-._~!/]*$/.test(o)
        ? o
        : o
            .split("/")
            .map((f) => am(f, c))
            .join("/")
      : am(o, c);
}
function em({ path: u, params: s, decoder: c, ...o }) {
  let f = !1;
  const d = Object.create(null);
  if (!u || u === "/") return { interpolatedPath: "/", usedParams: d, isMissingParams: f };
  if (!u.includes("$")) return { interpolatedPath: u, usedParams: d, isMissingParams: f };
  const v = u.length;
  let p = 0,
    y,
    m = "";
  for (; p < v; ) {
    const S = p;
    y = No(u, S, y);
    const g = y[5];
    if (((p = g + 1), S === g)) continue;
    const b = y[0];
    if (b === 0) {
      m += "/" + u.substring(S, g);
      continue;
    }
    if (b === 2) {
      const M = s._splat;
      ((d._splat = M), (d["*"] = M));
      const A = u.substring(S, y[1]),
        L = u.substring(y[4], g);
      if (!M) {
        ((f = !0), (A || L) && (m += "/" + A + L));
        continue;
      }
      const H = bo("_splat", s, c);
      m += "/" + A + H + L;
      continue;
    }
    if (b === 1) {
      const M = u.substring(y[2], y[3]);
      (!f && !(M in s) && (f = !0), (d[M] = s[M]));
      const A = u.substring(S, y[1]),
        L = u.substring(y[4], g),
        H = bo(M, s, c) ?? "undefined";
      m += "/" + A + H + L;
      continue;
    }
    if (b === 3) {
      const M = u.substring(y[2], y[3]),
        A = s[M];
      if (A == null) continue;
      d[M] = A;
      const L = u.substring(S, y[1]),
        H = u.substring(y[4], g),
        D = bo(M, s, c) ?? "";
      m += "/" + L + D + H;
      continue;
    }
  }
  return (
    u.endsWith("/") && (m += "/"), { usedParams: d, interpolatedPath: m || "/", isMissingParams: f }
  );
}
function am(u, s) {
  const c = encodeURIComponent(u);
  return s?.(c) ?? c;
}
function le(u) {
  return !!u?.isNotFound;
}
function k0() {
  try {
    if (typeof window < "u" && typeof window.sessionStorage == "object")
      return window.sessionStorage;
  } catch {}
}
var xo = "tsr-scroll-restoration-v1_3",
  W0 = (u, s) => {
    let c;
    return (...o) => {
      c ||
        (c = setTimeout(() => {
          (u(...o), (c = null));
        }, s));
    };
  };
function F0() {
  const u = k0();
  if (!u) return null;
  const s = u.getItem(xo);
  let c = s ? JSON.parse(s) : {};
  return {
    state: c,
    set: (o) => {
      c = qa(o, c) || c;
      try {
        u.setItem(xo, JSON.stringify(c));
      } catch {
        console.warn("[ts-router] Could not persist scroll restoration state to sessionStorage.");
      }
    },
  };
}
var Bi = F0(),
  P0 = (u) => u.state.__TSR_key || u.href;
function $0(u) {
  const s = [];
  let c;
  for (; (c = u.parentNode); )
    (s.push(`${u.tagName}:nth-child(${Array.prototype.indexOf.call(c.children, u) + 1})`), (u = c));
  return `${s.reverse().join(" > ")}`.toLowerCase();
}
var Qi = !1;
function I0({
  storageKey: u,
  key: s,
  behavior: c,
  shouldScrollRestoration: o,
  scrollToTopSelectors: f,
  location: d,
}) {
  let v;
  try {
    v = JSON.parse(sessionStorage.getItem(u) || "{}");
  } catch (m) {
    console.error(m);
    return;
  }
  const p = s || window.history.state?.__TSR_key,
    y = v[p];
  Qi = !0;
  t: {
    if (o && y && Object.keys(y).length > 0) {
      for (const g in y) {
        const b = y[g];
        if (g === "window") window.scrollTo({ top: b.scrollY, left: b.scrollX, behavior: c });
        else if (g) {
          const M = document.querySelector(g);
          M && ((M.scrollLeft = b.scrollX), (M.scrollTop = b.scrollY));
        }
      }
      break t;
    }
    const m = (d ?? window.location).hash.split("#", 2)[1];
    if (m) {
      const g = window.history.state?.__hashScrollIntoViewOptions ?? !0;
      if (g) {
        const b = document.getElementById(m);
        b && b.scrollIntoView(g);
      }
      break t;
    }
    const S = { top: 0, left: 0, behavior: c };
    if ((window.scrollTo(S), f))
      for (const g of f) {
        if (g === "window") continue;
        const b = typeof g == "function" ? g() : document.querySelector(g);
        b && b.scrollTo(S);
      }
  }
  Qi = !1;
}
function tp(u, s) {
  if (
    !Bi ||
    ((u.options.scrollRestoration ?? !1) && (u.isScrollRestoring = !0),
    u.isScrollRestorationSetup || !Bi)
  )
    return;
  ((u.isScrollRestorationSetup = !0), (Qi = !1));
  const c = u.options.getScrollRestorationKey || P0;
  window.history.scrollRestoration = "manual";
  const o = (f) => {
    if (Qi || !u.isScrollRestoring) return;
    let d = "";
    if (f.target === document || f.target === window) d = "window";
    else {
      const p = f.target.getAttribute("data-scroll-restoration-id");
      p ? (d = `[data-scroll-restoration-id="${p}"]`) : (d = $0(f.target));
    }
    const v = c(u.stores.location.state);
    Bi.set((p) => {
      const y = (p[v] ||= {}),
        m = (y[d] ||= {});
      if (d === "window") ((m.scrollX = window.scrollX || 0), (m.scrollY = window.scrollY || 0));
      else if (d) {
        const S = document.querySelector(d);
        S && ((m.scrollX = S.scrollLeft || 0), (m.scrollY = S.scrollTop || 0));
      }
      return p;
    });
  };
  (typeof document < "u" && document.addEventListener("scroll", W0(o, 100), !0),
    u.subscribe("onRendered", (f) => {
      const d = c(f.toLocation);
      if (!u.resetNextScroll) {
        u.resetNextScroll = !0;
        return;
      }
      (typeof u.options.scrollRestoration == "function" &&
        !u.options.scrollRestoration({ location: u.latestLocation })) ||
        (I0({
          storageKey: xo,
          key: d,
          behavior: u.options.scrollRestorationBehavior,
          shouldScrollRestoration: u.isScrollRestoring,
          scrollToTopSelectors: u.options.scrollToTopSelectors,
          location: u.history.location,
        }),
        u.isScrollRestoring && Bi.set((v) => ((v[d] ||= {}), v)));
    }));
}
function ep(u) {
  if (typeof document < "u" && document.querySelector) {
    const s = u.stores.location.state,
      c = s.state.__hashScrollIntoViewOptions ?? !0;
    if (c && s.hash !== "") {
      const o = document.getElementById(s.hash);
      o && o.scrollIntoView(c);
    }
  }
}
function ap(u, s = String) {
  const c = new URLSearchParams();
  for (const o in u) {
    const f = u[o];
    f !== void 0 && c.set(o, s(f));
  }
  return c.toString();
}
function _o(u) {
  return u ? (u === "false" ? !1 : u === "true" ? !0 : +u * 0 === 0 && +u + "" === u ? +u : u) : "";
}
function lp(u) {
  const s = new URLSearchParams(u),
    c = Object.create(null);
  for (const [o, f] of s.entries()) {
    const d = c[o];
    d == null ? (c[o] = _o(f)) : Array.isArray(d) ? d.push(_o(f)) : (c[o] = [d, _o(f)]);
  }
  return c;
}
var np = ip(JSON.parse),
  up = cp(JSON.stringify, JSON.parse);
function ip(u) {
  return (s) => {
    s[0] === "?" && (s = s.substring(1));
    const c = lp(s);
    for (const o in c) {
      const f = c[o];
      if (typeof f == "string")
        try {
          c[o] = u(f);
        } catch {}
    }
    return c;
  };
}
function cp(u, s) {
  const c = typeof s == "function";
  function o(f) {
    if (typeof f == "object" && f !== null)
      try {
        return u(f);
      } catch {}
    else if (c && typeof f == "string")
      try {
        return (s(f), u(f));
      } catch {}
    return f;
  }
  return (f) => {
    const d = ap(f, o);
    return d ? `?${d}` : "";
  };
}
var rl = "__root__";
function sp(u) {
  if (
    ((u.statusCode = u.statusCode || u.code || 307),
    !u._builtLocation && !u.reloadDocument && typeof u.href == "string")
  )
    try {
      (new URL(u.href), (u.reloadDocument = !0));
    } catch {}
  const s = new Headers(u.headers);
  u.href && s.get("Location") === null && s.set("Location", u.href);
  const c = new Response(null, { status: u.statusCode, headers: s });
  if (((c.options = u), u.throw)) throw c;
  return c;
}
function re(u) {
  return u instanceof Response && !!u.options;
}
function op(u) {
  return {
    input: ({ url: s }) => {
      for (const c of u) s = Co(c, s);
      return s;
    },
    output: ({ url: s }) => {
      for (let c = u.length - 1; c >= 0; c--) s = zm(u[c], s);
      return s;
    },
  };
}
function fp(u) {
  const s = Am(u.basepath),
    c = `/${s}`,
    o = `${c}/`,
    f = u.caseSensitive ? c : c.toLowerCase(),
    d = u.caseSensitive ? o : o.toLowerCase();
  return {
    input: ({ url: v }) => {
      const p = u.caseSensitive ? v.pathname : v.pathname.toLowerCase();
      return (
        p === f ? (v.pathname = "/") : p.startsWith(d) && (v.pathname = v.pathname.slice(c.length)),
        v
      );
    },
    output: ({ url: v }) => ((v.pathname = Hi(["/", s, v.pathname])), v),
  };
}
function Co(u, s) {
  const c = u?.input?.({ url: s });
  if (c) {
    if (typeof c == "string") return new URL(c);
    if (c instanceof URL) return c;
  }
  return s;
}
function zm(u, s) {
  const c = u?.output?.({ url: s });
  if (c) {
    if (typeof c == "string") return new URL(c);
    if (c instanceof URL) return c;
  }
  return s;
}
function rp(u, s) {
  const { createMutableStore: c, createReadonlyStore: o, batch: f, init: d } = s,
    v = new Map(),
    p = new Map(),
    y = new Map(),
    m = c(u.status),
    S = c(u.loadedAt),
    g = c(u.isLoading),
    b = c(u.isTransitioning),
    M = c(u.location),
    A = c(u.resolvedLocation),
    L = c(u.statusCode),
    H = c(u.redirect),
    D = c([]),
    Y = c([]),
    X = c([]),
    V = o(() => Mo(v, D.state)),
    k = o(() => Mo(p, Y.state)),
    W = o(() => Mo(y, X.state)),
    w = o(() => D.state[0]),
    J = o(() => D.state.some((G) => v.get(G)?.state.status === "pending")),
    K = o(() => ({
      locationHref: M.state.href,
      resolvedLocationHref: A.state?.href,
      status: m.state,
    })),
    lt = o(() => ({
      status: m.state,
      loadedAt: S.state,
      isLoading: g.state,
      isTransitioning: b.state,
      matches: V.state,
      location: M.state,
      resolvedLocation: A.state,
      statusCode: L.state,
      redirect: H.state,
    })),
    P = ru(64);
  function ft(G) {
    let et = P.get(G);
    return (
      et ||
        ((et = o(() => {
          const Mt = D.state;
          for (const St of Mt) {
            const T = v.get(St);
            if (T && T.routeId === G) return T.state;
          }
        })),
        P.set(G, et)),
      et
    );
  }
  const pt = {
    status: m,
    loadedAt: S,
    isLoading: g,
    isTransitioning: b,
    location: M,
    resolvedLocation: A,
    statusCode: L,
    redirect: H,
    matchesId: D,
    pendingMatchesId: Y,
    cachedMatchesId: X,
    activeMatchesSnapshot: V,
    pendingMatchesSnapshot: k,
    cachedMatchesSnapshot: W,
    firstMatchId: w,
    hasPendingMatches: J,
    matchRouteReactivity: K,
    activeMatchStoresById: v,
    pendingMatchStoresById: p,
    cachedMatchStoresById: y,
    __store: lt,
    getMatchStoreByRouteId: ft,
    setActiveMatches: Ht,
    setPendingMatches: At,
    setCachedMatches: U,
  };
  (Ht(u.matches), d?.(pt));
  function Ht(G) {
    To(G, v, D, c, f);
  }
  function At(G) {
    To(G, p, Y, c, f);
  }
  function U(G) {
    To(G, y, X, c, f);
  }
  return pt;
}
function Mo(u, s) {
  const c = [];
  for (const o of s) {
    const f = u.get(o);
    f && c.push(f.state);
  }
  return c;
}
function To(u, s, c, o, f) {
  const d = u.map((p) => p.id),
    v = new Set(d);
  f(() => {
    for (const p of s.keys()) v.has(p) || s.delete(p);
    for (const p of u) {
      const y = s.get(p.id);
      if (!y) {
        const m = o(p);
        ((m.routeId = p.routeId), s.set(p.id, m));
        continue;
      }
      ((y.routeId = p.routeId), y.state !== p && y.setState(() => p));
    }
    B0(c.state, d) || c.setState(() => d);
  });
}
var Do = (u) => {
    if (!u.rendered) return ((u.rendered = !0), u.onReady?.());
  },
  dp = (u) =>
    u.stores.matchesId.state.some(
      (s) => u.stores.activeMatchStoresById.get(s)?.state._forcePending,
    ),
  ki = (u, s) => !!(u.preload && !u.router.stores.activeMatchStoresById.has(s)),
  dl = (u, s, c = !0) => {
    const o = { ...(u.router.options.context ?? {}) },
      f = c ? s : s - 1;
    for (let d = 0; d <= f; d++) {
      const v = u.matches[d];
      if (!v) continue;
      const p = u.router.getMatch(v.id);
      p && Object.assign(o, p.__routeContext, p.__beforeLoadContext);
    }
    return o;
  },
  lm = (u, s) => {
    if (!u.matches.length) return;
    const c = s.routeId,
      o = u.matches.findIndex((v) => v.routeId === u.router.routeTree.id),
      f = o >= 0 ? o : 0;
    let d = c
      ? u.matches.findIndex((v) => v.routeId === c)
      : (u.firstBadMatchIndex ?? u.matches.length - 1);
    d < 0 && (d = f);
    for (let v = d; v >= 0; v--) {
      const p = u.matches[v];
      if (u.router.looseRoutesById[p.routeId].options.notFoundComponent) return v;
    }
    return c ? d : f;
  },
  wa = (u, s, c) => {
    if (!(!re(c) && !le(c)))
      throw (
        (re(c) && c.redirectHandled && !c.options.reloadDocument) ||
          (s &&
            (s._nonReactive.beforeLoadPromise?.resolve(),
            s._nonReactive.loaderPromise?.resolve(),
            (s._nonReactive.beforeLoadPromise = void 0),
            (s._nonReactive.loaderPromise = void 0),
            (s._nonReactive.error = c),
            u.updateMatch(s.id, (o) => ({
              ...o,
              status: re(c) ? "redirected" : o.status === "pending" ? "success" : o.status,
              context: dl(u, s.index),
              isFetching: !1,
              error: c,
            })),
            le(c) && !c.routeId && (c.routeId = s.routeId),
            s._nonReactive.loadPromise?.resolve()),
          re(c) &&
            ((u.rendered = !0),
            (c.options._fromLocation = u.location),
            (c.redirectHandled = !0),
            (c = u.router.resolveRedirect(c)))),
        c
      );
  },
  Om = (u, s) => {
    const c = u.router.getMatch(s);
    return !!(!c || c._nonReactive.dehydrated);
  },
  nm = (u, s, c) => {
    const o = dl(u, c);
    u.updateMatch(s, (f) => ({ ...f, context: o }));
  },
  iu = (u, s, c, o) => {
    const { id: f, routeId: d } = u.matches[s],
      v = u.router.looseRoutesById[d];
    if (c instanceof Promise) throw c;
    ((c.routerCode = o), (u.firstBadMatchIndex ??= s), wa(u, u.router.getMatch(f), c));
    try {
      v.options.onError?.(c);
    } catch (p) {
      ((c = p), wa(u, u.router.getMatch(f), c));
    }
    (u.updateMatch(
      f,
      (p) => (
        p._nonReactive.beforeLoadPromise?.resolve(),
        (p._nonReactive.beforeLoadPromise = void 0),
        p._nonReactive.loadPromise?.resolve(),
        {
          ...p,
          error: c,
          status: "error",
          isFetching: !1,
          updatedAt: Date.now(),
          abortController: new AbortController(),
        }
      ),
    ),
      !u.preload && !re(c) && !le(c) && (u.serialError ??= c));
  },
  xm = (u, s, c, o) => {
    if (o._nonReactive.pendingTimeout !== void 0) return;
    const f = c.options.pendingMs ?? u.router.options.defaultPendingMs;
    if (
      u.onReady &&
      !ki(u, s) &&
      (c.options.loader || c.options.beforeLoad || Dm(c)) &&
      typeof f == "number" &&
      f !== 1 / 0 &&
      (c.options.pendingComponent ?? u.router.options?.defaultPendingComponent)
    ) {
      const d = setTimeout(() => {
        Do(u);
      }, f);
      o._nonReactive.pendingTimeout = d;
    }
  },
  hp = (u, s, c) => {
    const o = u.router.getMatch(s);
    if (!o._nonReactive.beforeLoadPromise && !o._nonReactive.loaderPromise) return;
    xm(u, s, c, o);
    const f = () => {
      const d = u.router.getMatch(s);
      d.preload && (d.status === "redirected" || d.status === "notFound") && wa(u, d, d.error);
    };
    return o._nonReactive.beforeLoadPromise ? o._nonReactive.beforeLoadPromise.then(f) : f();
  },
  mp = (u, s, c, o) => {
    const f = u.router.getMatch(s);
    let d = f._nonReactive.loadPromise;
    f._nonReactive.loadPromise = cn(() => {
      (d?.resolve(), (d = void 0));
    });
    const { paramsError: v, searchError: p } = f;
    (v && iu(u, c, v, "PARSE_PARAMS"), p && iu(u, c, p, "VALIDATE_SEARCH"), xm(u, s, o, f));
    const y = new AbortController();
    let m = !1;
    const S = () => {
        m ||
          ((m = !0),
          u.updateMatch(s, (V) => ({
            ...V,
            isFetching: "beforeLoad",
            fetchCount: V.fetchCount + 1,
            abortController: y,
          })));
      },
      g = () => {
        (f._nonReactive.beforeLoadPromise?.resolve(),
          (f._nonReactive.beforeLoadPromise = void 0),
          u.updateMatch(s, (V) => ({ ...V, isFetching: !1 })));
      };
    if (!o.options.beforeLoad) {
      u.router.batch(() => {
        (S(), g());
      });
      return;
    }
    f._nonReactive.beforeLoadPromise = cn();
    const b = { ...dl(u, c, !1), ...f.__routeContext },
      { search: M, params: A, cause: L } = f,
      H = ki(u, s),
      D = {
        search: M,
        abortController: y,
        params: A,
        preload: H,
        context: b,
        location: u.location,
        navigate: (V) => u.router.navigate({ ...V, _fromLocation: u.location }),
        buildLocation: u.router.buildLocation,
        cause: H ? "preload" : L,
        matches: u.matches,
        routeId: o.id,
        ...u.router.options.additionalContext,
      },
      Y = (V) => {
        if (V === void 0) {
          u.router.batch(() => {
            (S(), g());
          });
          return;
        }
        ((re(V) || le(V)) && (S(), iu(u, c, V, "BEFORE_LOAD")),
          u.router.batch(() => {
            (S(), u.updateMatch(s, (k) => ({ ...k, __beforeLoadContext: V })), g());
          }));
      };
    let X;
    try {
      if (((X = o.options.beforeLoad(D)), fu(X)))
        return (
          S(),
          X.catch((V) => {
            iu(u, c, V, "BEFORE_LOAD");
          }).then(Y)
        );
    } catch (V) {
      (S(), iu(u, c, V, "BEFORE_LOAD"));
    }
    Y(X);
  },
  vp = (u, s) => {
    const { id: c, routeId: o } = u.matches[s],
      f = u.router.looseRoutesById[o],
      d = () => p(),
      v = () => mp(u, c, s, f),
      p = () => {
        if (Om(u, c)) return;
        const y = hp(u, c, f);
        return fu(y) ? y.then(v) : v();
      };
    return d();
  },
  yp = (u, s, c) => {
    const o = u.router.getMatch(s);
    if (!o || (!c.options.head && !c.options.scripts && !c.options.headers)) return;
    const f = {
      ssr: u.router.options.ssr,
      matches: u.matches,
      match: o,
      params: o.params,
      loaderData: o.loaderData,
    };
    return Promise.all([c.options.head?.(f), c.options.scripts?.(f), c.options.headers?.(f)]).then(
      ([d, v, p]) => ({
        meta: d?.meta,
        links: d?.links,
        headScripts: d?.scripts,
        headers: p,
        scripts: v,
        styles: d?.styles,
      }),
    );
  },
  Cm = (u, s, c, o, f) => {
    const d = s[o - 1],
      { params: v, loaderDeps: p, abortController: y, cause: m } = u.router.getMatch(c),
      S = dl(u, o),
      g = ki(u, c);
    return {
      params: v,
      deps: p,
      preload: !!g,
      parentMatchPromise: d,
      abortController: y,
      context: S,
      location: u.location,
      navigate: (b) => u.router.navigate({ ...b, _fromLocation: u.location }),
      cause: g ? "preload" : m,
      route: f,
      ...u.router.options.additionalContext,
    };
  },
  um = async (u, s, c, o, f) => {
    try {
      const d = u.router.getMatch(c);
      try {
        (!(z0 ?? u.router.isServer) || d.ssr === !0) && du(f);
        const v = f.options.loader,
          p = typeof v == "function" ? v : v?.handler,
          y = p?.(Cm(u, s, c, o, f)),
          m = !!p && fu(y);
        if (
          ((m ||
            f._lazyPromise ||
            f._componentsPromise ||
            f.options.head ||
            f.options.scripts ||
            f.options.headers ||
            d._nonReactive.minPendingPromise) &&
            u.updateMatch(c, (g) => ({ ...g, isFetching: "loader" })),
          p)
        ) {
          const g = m ? await y : y;
          (wa(u, u.router.getMatch(c), g),
            g !== void 0 && u.updateMatch(c, (b) => ({ ...b, loaderData: g })));
        }
        f._lazyPromise && (await f._lazyPromise);
        const S = d._nonReactive.minPendingPromise;
        (S && (await S),
          f._componentsPromise && (await f._componentsPromise),
          u.updateMatch(c, (g) => ({
            ...g,
            error: void 0,
            context: dl(u, o),
            status: "success",
            isFetching: !1,
            updatedAt: Date.now(),
          })));
      } catch (v) {
        let p = v;
        if (p?.name === "AbortError") {
          if (d.abortController.signal.aborted) {
            (d._nonReactive.loaderPromise?.resolve(), (d._nonReactive.loaderPromise = void 0));
            return;
          }
          u.updateMatch(c, (m) => ({
            ...m,
            status: m.status === "pending" ? "success" : m.status,
            isFetching: !1,
            context: dl(u, o),
          }));
          return;
        }
        const y = d._nonReactive.minPendingPromise;
        (y && (await y),
          le(v) && (await f.options.notFoundComponent?.preload?.()),
          wa(u, u.router.getMatch(c), v));
        try {
          f.options.onError?.(v);
        } catch (m) {
          ((p = m), wa(u, u.router.getMatch(c), m));
        }
        (!re(p) && !le(p) && (await du(f, ["errorComponent"])),
          u.updateMatch(c, (m) => ({
            ...m,
            error: p,
            context: dl(u, o),
            status: "error",
            isFetching: !1,
          })));
      }
    } catch (d) {
      const v = u.router.getMatch(c);
      (v && (v._nonReactive.loaderPromise = void 0), wa(u, v, d));
    }
  },
  pp = async (u, s, c) => {
    async function o(M, A, L, H, D) {
      const Y = Date.now() - A.updatedAt,
        X = M
          ? (D.options.preloadStaleTime ?? u.router.options.defaultPreloadStaleTime ?? 3e4)
          : (D.options.staleTime ?? u.router.options.defaultStaleTime ?? 0),
        V = D.options.shouldReload,
        k = typeof V == "function" ? V(Cm(u, s, f, c, D)) : V,
        { status: W, invalid: w } = H,
        J = Y >= X && (!!u.forceStaleReload || H.cause === "enter" || (L !== void 0 && L !== H.id));
      ((v = W === "success" && (w || (k ?? J))),
        (M && D.options.preload === !1) ||
          (v && !u.sync && S
            ? ((p = !0),
              (async () => {
                try {
                  await um(u, s, f, c, D);
                  const K = u.router.getMatch(f);
                  (K._nonReactive.loaderPromise?.resolve(),
                    K._nonReactive.loadPromise?.resolve(),
                    (K._nonReactive.loaderPromise = void 0),
                    (K._nonReactive.loadPromise = void 0));
                } catch (K) {
                  re(K) && (await u.router.navigate(K.options));
                }
              })())
            : W !== "success" || v
              ? await um(u, s, f, c, D)
              : nm(u, f, c)));
    }
    const { id: f, routeId: d } = u.matches[c];
    let v = !1,
      p = !1;
    const y = u.router.looseRoutesById[d],
      m = y.options.loader,
      S =
        ((typeof m == "function" ? void 0 : m?.staleReloadMode) ??
          u.router.options.defaultStaleReloadMode) !== "blocking";
    if (Om(u, f)) {
      if (!u.router.getMatch(f)) return u.matches[c];
      nm(u, f, c);
    } else {
      const M = u.router.getMatch(f),
        A = u.router.stores.matchesId.state[c],
        L =
          ((A && u.router.stores.activeMatchStoresById.get(A)) || null)?.routeId === d
            ? A
            : u.router.stores.activeMatchesSnapshot.state.find((D) => D.routeId === d)?.id,
        H = ki(u, f);
      if (M._nonReactive.loaderPromise) {
        if (M.status === "success" && !u.sync && !M.preload && S) return M;
        await M._nonReactive.loaderPromise;
        const D = u.router.getMatch(f),
          Y = D._nonReactive.error || D.error;
        (Y && wa(u, D, Y), D.status === "pending" && (await o(H, M, L, D, y)));
      } else {
        const D = H && !u.router.stores.activeMatchStoresById.has(f),
          Y = u.router.getMatch(f);
        ((Y._nonReactive.loaderPromise = cn()),
          D !== Y.preload && u.updateMatch(f, (X) => ({ ...X, preload: D })),
          await o(H, M, L, Y, y));
      }
    }
    const g = u.router.getMatch(f);
    (p ||
      (g._nonReactive.loaderPromise?.resolve(),
      g._nonReactive.loadPromise?.resolve(),
      (g._nonReactive.loadPromise = void 0)),
      clearTimeout(g._nonReactive.pendingTimeout),
      (g._nonReactive.pendingTimeout = void 0),
      p || (g._nonReactive.loaderPromise = void 0),
      (g._nonReactive.dehydrated = void 0));
    const b = p ? g.isFetching : !1;
    return b !== g.isFetching || g.invalid !== !1
      ? (u.updateMatch(f, (M) => ({ ...M, isFetching: b, invalid: !1 })), u.router.getMatch(f))
      : g;
  };
async function im(u) {
  const s = u,
    c = [];
  dp(s.router) && Do(s);
  let o;
  for (let b = 0; b < s.matches.length; b++) {
    try {
      const M = vp(s, b);
      fu(M) && (await M);
    } catch (M) {
      if (re(M)) throw M;
      if (le(M)) o = M;
      else if (!s.preload) throw M;
      break;
    }
    if (s.serialError) break;
  }
  const f = s.firstBadMatchIndex ?? s.matches.length,
    d = o && !s.preload ? lm(s, o) : void 0,
    v = o && s.preload ? 0 : d !== void 0 ? Math.min(d + 1, f) : f;
  let p, y;
  for (let b = 0; b < v; b++) c.push(pp(s, c, b));
  try {
    await Promise.all(c);
  } catch {
    const b = await Promise.allSettled(c);
    for (const M of b) {
      if (M.status !== "rejected") continue;
      const A = M.reason;
      if (re(A)) throw A;
      le(A) ? (p ??= A) : (y ??= A);
    }
    if (y !== void 0) throw y;
  }
  const m = p ?? (o && !s.preload ? o : void 0);
  let S = s.serialError ? (s.firstBadMatchIndex ?? 0) : s.matches.length - 1;
  if (!m && o && s.preload) return s.matches;
  if (m) {
    const b = lm(s, m);
    b === void 0 && fa();
    const M = s.matches[b],
      A = s.router.looseRoutesById[M.routeId],
      L = s.router.options?.defaultNotFoundComponent;
    (!A.options.notFoundComponent && L && (A.options.notFoundComponent = L),
      (m.routeId = M.routeId));
    const H = M.routeId === s.router.routeTree.id;
    (s.updateMatch(M.id, (D) => ({
      ...D,
      ...(H
        ? { status: "success", globalNotFound: !0, error: void 0 }
        : { status: "notFound", error: m }),
      isFetching: !1,
    })),
      (S = b),
      await du(A, ["notFoundComponent"]));
  } else if (!s.preload) {
    const b = s.matches[0];
    b.globalNotFound ||
      (s.router.getMatch(b.id)?.globalNotFound &&
        s.updateMatch(b.id, (M) => ({ ...M, globalNotFound: !1, error: void 0 })));
  }
  if (s.serialError && s.firstBadMatchIndex !== void 0) {
    const b = s.router.looseRoutesById[s.matches[s.firstBadMatchIndex].routeId];
    await du(b, ["errorComponent"]);
  }
  for (let b = 0; b <= S; b++) {
    const { id: M, routeId: A } = s.matches[b],
      L = s.router.looseRoutesById[A];
    try {
      const H = yp(s, M, L);
      if (H) {
        const D = await H;
        s.updateMatch(M, (Y) => ({ ...Y, ...D }));
      }
    } catch (H) {
      console.error(`Error executing head for route ${A}:`, H);
    }
  }
  const g = Do(s);
  if ((fu(g) && (await g), m)) throw m;
  if (s.serialError && !s.preload && !s.onReady) throw s.serialError;
  return s.matches;
}
function cm(u, s) {
  const c = s.map((o) => u.options[o]?.preload?.()).filter(Boolean);
  if (c.length !== 0) return Promise.all(c);
}
function du(u, s = ji) {
  !u._lazyLoaded &&
    u._lazyPromise === void 0 &&
    (u.lazyFn
      ? (u._lazyPromise = u.lazyFn().then((o) => {
          const { id: f, ...d } = o.options;
          (Object.assign(u.options, d), (u._lazyLoaded = !0), (u._lazyPromise = void 0));
        }))
      : (u._lazyLoaded = !0));
  const c = () =>
    u._componentsLoaded
      ? void 0
      : s === ji
        ? (() => {
            if (u._componentsPromise === void 0) {
              const o = cm(u, ji);
              o
                ? (u._componentsPromise = o.then(() => {
                    ((u._componentsLoaded = !0), (u._componentsPromise = void 0));
                  }))
                : (u._componentsLoaded = !0);
            }
            return u._componentsPromise;
          })()
        : cm(u, s);
  return u._lazyPromise ? u._lazyPromise.then(c) : c();
}
function Dm(u) {
  for (const s of ji) if (u.options[s]?.preload) return !0;
  return !1;
}
var ji = ["component", "errorComponent", "pendingComponent", "notFoundComponent"],
  Ga = "__TSR_index",
  sm = "popstate",
  om = "beforeunload";
function gp(u) {
  let s = u.getLocation();
  const c = new Set(),
    o = (v) => {
      ((s = u.getLocation()), c.forEach((p) => p({ location: s, action: v })));
    },
    f = (v) => {
      (u.notifyOnIndexChange ?? !0) ? o(v) : (s = u.getLocation());
    },
    d = async ({ task: v, navigateOpts: p, ...y }) => {
      if (p?.ignoreBlocker ?? !1) {
        v();
        return;
      }
      const m = u.getBlockers?.() ?? [],
        S = y.type === "PUSH" || y.type === "REPLACE";
      if (typeof document < "u" && m.length && S)
        for (const g of m) {
          const b = Vi(y.path, y.state);
          if (await g.blockerFn({ currentLocation: s, nextLocation: b, action: y.type })) {
            u.onBlocked?.();
            return;
          }
        }
      v();
    };
  return {
    get location() {
      return s;
    },
    get length() {
      return u.getLength();
    },
    subscribers: c,
    subscribe: (v) => (
      c.add(v),
      () => {
        c.delete(v);
      }
    ),
    push: (v, p, y) => {
      const m = s.state[Ga];
      ((p = fm(m + 1, p)),
        d({
          task: () => {
            (u.pushState(v, p), o({ type: "PUSH" }));
          },
          navigateOpts: y,
          type: "PUSH",
          path: v,
          state: p,
        }));
    },
    replace: (v, p, y) => {
      const m = s.state[Ga];
      ((p = fm(m, p)),
        d({
          task: () => {
            (u.replaceState(v, p), o({ type: "REPLACE" }));
          },
          navigateOpts: y,
          type: "REPLACE",
          path: v,
          state: p,
        }));
    },
    go: (v, p) => {
      d({
        task: () => {
          (u.go(v), f({ type: "GO", index: v }));
        },
        navigateOpts: p,
        type: "GO",
      });
    },
    back: (v) => {
      d({
        task: () => {
          (u.back(v?.ignoreBlocker ?? !1), f({ type: "BACK" }));
        },
        navigateOpts: v,
        type: "BACK",
      });
    },
    forward: (v) => {
      d({
        task: () => {
          (u.forward(v?.ignoreBlocker ?? !1), f({ type: "FORWARD" }));
        },
        navigateOpts: v,
        type: "FORWARD",
      });
    },
    canGoBack: () => s.state[Ga] !== 0,
    createHref: (v) => u.createHref(v),
    block: (v) => {
      if (!u.setBlockers) return () => {};
      const p = u.getBlockers?.() ?? [];
      return (
        u.setBlockers([...p, v]),
        () => {
          const y = u.getBlockers?.() ?? [];
          u.setBlockers?.(y.filter((m) => m !== v));
        }
      );
    },
    flush: () => u.flush?.(),
    destroy: () => u.destroy?.(),
    notify: o,
  };
}
function fm(u, s) {
  s || (s = {});
  const c = qo();
  return { ...s, key: c, __TSR_key: c, [Ga]: u };
}
function Sp(u) {
  const s = typeof document < "u" ? window : void 0,
    c = s.history.pushState,
    o = s.history.replaceState;
  let f = [];
  const d = () => f,
    v = (J) => (f = J),
    p = (J) => J,
    y = () => Vi(`${s.location.pathname}${s.location.search}${s.location.hash}`, s.history.state);
  if (!s.history.state?.__TSR_key && !s.history.state?.key) {
    const J = qo();
    s.history.replaceState({ [Ga]: 0, key: J, __TSR_key: J }, "");
  }
  let m = y(),
    S,
    g = !1,
    b = !1,
    M = !1,
    A = !1;
  const L = () => m;
  let H, D;
  const Y = () => {
      H &&
        ((w._ignoreSubscribers = !0),
        (H.isPush ? s.history.pushState : s.history.replaceState)(H.state, "", H.href),
        (w._ignoreSubscribers = !1),
        (H = void 0),
        (D = void 0),
        (S = void 0));
    },
    X = (J, K, lt) => {
      const P = p(K);
      (D || (S = m),
        (m = Vi(K, lt)),
        (H = { href: P, state: lt, isPush: H?.isPush || J === "push" }),
        D || (D = Promise.resolve().then(() => Y())));
    },
    V = (J) => {
      ((m = y()), w.notify({ type: J }));
    },
    k = async () => {
      if (b) {
        b = !1;
        return;
      }
      const J = y(),
        K = J.state[Ga] - m.state[Ga],
        lt = K === 1,
        P = K === -1,
        ft = (!lt && !P) || g;
      g = !1;
      const pt = ft ? "GO" : P ? "BACK" : "FORWARD",
        Ht = ft ? { type: "GO", index: K } : { type: P ? "BACK" : "FORWARD" };
      if (M) M = !1;
      else {
        const At = d();
        if (typeof document < "u" && At.length) {
          for (const U of At)
            if (await U.blockerFn({ currentLocation: m, nextLocation: J, action: pt })) {
              ((b = !0), s.history.go(1), w.notify(Ht));
              return;
            }
        }
      }
      ((m = y()), w.notify(Ht));
    },
    W = (J) => {
      if (A) {
        A = !1;
        return;
      }
      let K = !1;
      const lt = d();
      if (typeof document < "u" && lt.length)
        for (const P of lt) {
          const ft = P.enableBeforeUnload ?? !0;
          if (ft === !0) {
            K = !0;
            break;
          }
          if (typeof ft == "function" && ft() === !0) {
            K = !0;
            break;
          }
        }
      if (K) return (J.preventDefault(), (J.returnValue = ""));
    },
    w = gp({
      getLocation: L,
      getLength: () => s.history.length,
      pushState: (J, K) => X("push", J, K),
      replaceState: (J, K) => X("replace", J, K),
      back: (J) => (J && (M = !0), (A = !0), s.history.back()),
      forward: (J) => {
        (J && (M = !0), (A = !0), s.history.forward());
      },
      go: (J) => {
        ((g = !0), s.history.go(J));
      },
      createHref: (J) => p(J),
      flush: Y,
      destroy: () => {
        ((s.history.pushState = c),
          (s.history.replaceState = o),
          s.removeEventListener(om, W, { capture: !0 }),
          s.removeEventListener(sm, k));
      },
      onBlocked: () => {
        S && m !== S && (m = S);
      },
      getBlockers: d,
      setBlockers: v,
      notifyOnIndexChange: !1,
    });
  return (
    s.addEventListener(om, W, { capture: !0 }),
    s.addEventListener(sm, k),
    (s.history.pushState = function (...J) {
      const K = c.apply(s.history, J);
      return (w._ignoreSubscribers || V("PUSH"), K);
    }),
    (s.history.replaceState = function (...J) {
      const K = o.apply(s.history, J);
      return (w._ignoreSubscribers || V("REPLACE"), K);
    }),
    w
  );
}
function bp(u) {
  let s = u.replace(/[\x00-\x1f\x7f]/g, "");
  return (s.startsWith("//") && (s = "/" + s.replace(/^\/+/, "")), s);
}
function Vi(u, s) {
  const c = bp(u),
    o = c.indexOf("#"),
    f = c.indexOf("?"),
    d = qo();
  return {
    href: c,
    pathname: c.substring(0, o > 0 ? (f > 0 ? Math.min(o, f) : o) : f > 0 ? f : c.length),
    hash: o > -1 ? c.substring(o) : "",
    search: f > -1 ? c.slice(f, o === -1 ? void 0 : o) : "",
    state: s || { [Ga]: 0, key: d, __TSR_key: d },
  };
}
function qo() {
  return (Math.random() + 1).toString(36).substring(7);
}
function un(u, s) {
  const c = s,
    o = u;
  return {
    fromLocation: c,
    toLocation: o,
    pathChanged: c?.pathname !== o.pathname,
    hrefChanged: c?.href !== o.href,
    hashChanged: c?.hash !== o.hash,
  };
}
var _p = class {
    constructor(u, s) {
      ((this.tempLocationKey = `${Math.round(Math.random() * 1e7)}`),
        (this.resetNextScroll = !0),
        (this.shouldViewTransition = void 0),
        (this.isViewTransitionTypesSupported = void 0),
        (this.subscribers = new Set()),
        (this.isScrollRestoring = !1),
        (this.isScrollRestorationSetup = !1),
        (this.startTransition = (c) => c()),
        (this.update = (c) => {
          const o = this.options,
            f = this.basepath ?? o?.basepath ?? "/",
            d = this.basepath === void 0,
            v = o?.rewrite;
          if (
            ((this.options = { ...o, ...c }),
            (this.isServer = this.options.isServer ?? typeof document > "u"),
            (this.protocolAllowlist = new Set(this.options.protocolAllowlist)),
            this.options.pathParamsAllowedCharacters &&
              (this.pathParamsDecoder = J0(this.options.pathParamsAllowedCharacters)),
            (!this.history || (this.options.history && this.options.history !== this.history)) &&
              (this.options.history
                ? (this.history = this.options.history)
                : (this.history = Sp())),
            (this.origin = this.options.origin),
            this.origin ||
              (window?.origin && window.origin !== "null"
                ? (this.origin = window.origin)
                : (this.origin = "http://localhost")),
            this.history && this.updateLatestLocation(),
            this.options.routeTree !== this.routeTree)
          ) {
            this.routeTree = this.options.routeTree;
            let S;
            ((this.resolvePathCache = ru(1e3)), (S = this.buildRouteTree()), this.setRoutes(S));
          }
          if (!this.stores && this.latestLocation) {
            const S = this.getStoreConfig(this);
            ((this.batch = S.batch), (this.stores = rp(Tp(this.latestLocation), S)), tp(this));
          }
          let p = !1;
          const y = this.options.basepath ?? "/",
            m = this.options.rewrite;
          if (d || f !== y || v !== m) {
            this.basepath = y;
            const S = [],
              g = Am(y);
            (g && g !== "/" && S.push(fp({ basepath: y })),
              m && S.push(m),
              (this.rewrite = S.length === 0 ? void 0 : S.length === 1 ? S[0] : op(S)),
              this.history && this.updateLatestLocation(),
              (p = !0));
          }
          (p && this.stores && this.stores.location.setState(() => this.latestLocation),
            typeof window < "u" &&
              "CSS" in window &&
              typeof window.CSS?.supports == "function" &&
              (this.isViewTransitionTypesSupported = window.CSS.supports(
                "selector(:active-view-transition-type(a)",
              )));
        }),
        (this.updateLatestLocation = () => {
          this.latestLocation = this.parseLocation(this.history.location, this.latestLocation);
        }),
        (this.buildRouteTree = () => {
          const c = G0(this.routeTree, this.options.caseSensitive, (o, f) => {
            o.init({ originalIndex: f });
          });
          return (this.options.routeMasks && H0(this.options.routeMasks, c.processedTree), c);
        }),
        (this.subscribe = (c, o) => {
          const f = { eventType: c, fn: o };
          return (
            this.subscribers.add(f),
            () => {
              this.subscribers.delete(f);
            }
          );
        }),
        (this.emit = (c) => {
          this.subscribers.forEach((o) => {
            o.eventType === c.type && o.fn(c);
          });
        }),
        (this.parseLocation = (c, o) => {
          const f = ({ pathname: y, search: m, hash: S, href: g, state: b }) => {
              if (!this.rewrite && !/[ \x00-\x1f\x7f\u0080-\uffff]/.test(y)) {
                const D = this.options.parseSearch(m),
                  Y = this.options.stringifySearch(D);
                return {
                  href: y + Y + S,
                  publicHref: g,
                  pathname: nu(y).path,
                  external: !1,
                  searchStr: Y,
                  search: il(o?.search, D),
                  hash: nu(S.slice(1)).path,
                  state: cl(o?.state, b),
                };
              }
              const M = new URL(g, this.origin),
                A = Co(this.rewrite, M),
                L = this.options.parseSearch(A.search),
                H = this.options.stringifySearch(L);
              return (
                (A.search = H),
                {
                  href: A.href.replace(A.origin, ""),
                  publicHref: g,
                  pathname: nu(A.pathname).path,
                  external: !!this.rewrite && A.origin !== this.origin,
                  searchStr: H,
                  search: il(o?.search, L),
                  hash: nu(A.hash.slice(1)).path,
                  state: cl(o?.state, b),
                }
              );
            },
            d = f(c),
            { __tempLocation: v, __tempKey: p } = d.state;
          if (v && (!p || p === this.tempLocationKey)) {
            const y = f(v);
            return (
              (y.state.key = d.state.key),
              (y.state.__TSR_key = d.state.__TSR_key),
              delete y.state.__tempLocation,
              { ...y, maskedLocation: d }
            );
          }
          return d;
        }),
        (this.resolvePathWithBase = (c, o) =>
          K0({
            base: c,
            to: jo(o),
            trailingSlash: this.options.trailingSlash,
            cache: this.resolvePathCache,
          })),
        (this.matchRoutes = (c, o, f) =>
          typeof c == "string"
            ? this.matchRoutesInternal({ pathname: c, search: o }, f)
            : this.matchRoutesInternal(c, o)),
        (this.getMatchedRoutes = (c) =>
          Rp({ pathname: c, routesById: this.routesById, processedTree: this.processedTree })),
        (this.cancelMatch = (c) => {
          const o = this.getMatch(c);
          o &&
            (o.abortController.abort(),
            clearTimeout(o._nonReactive.pendingTimeout),
            (o._nonReactive.pendingTimeout = void 0));
        }),
        (this.cancelMatches = () => {
          (this.stores.pendingMatchesId.state.forEach((c) => {
            this.cancelMatch(c);
          }),
            this.stores.matchesId.state.forEach((c) => {
              if (this.stores.pendingMatchStoresById.has(c)) return;
              const o = this.stores.activeMatchStoresById.get(c)?.state;
              o && (o.status === "pending" || o.isFetching === "loader") && this.cancelMatch(c);
            }));
        }),
        (this.buildLocation = (c) => {
          const o = (d = {}) => {
              const v = d._fromLocation || this.pendingBuiltLocation || this.latestLocation,
                p = this.matchRoutesLightweight(v);
              d.from;
              const y = d.unsafeRelative === "path" ? v.pathname : (d.from ?? p.fullPath),
                m = this.resolvePathWithBase(y, "."),
                S = p.search,
                g = Object.assign(Object.create(null), p.params),
                b = d.to
                  ? this.resolvePathWithBase(m, `${d.to}`)
                  : this.resolvePathWithBase(m, "."),
                M =
                  d.params === !1 || d.params === null
                    ? Object.create(null)
                    : (d.params ?? !0) === !0
                      ? g
                      : Object.assign(g, qa(d.params, g)),
                A = this.getMatchedRoutes(b);
              let L = A.matchedRoutes;
              if (
                ((!A.foundRoute || (A.foundRoute.path !== "/" && A.routeParams["**"])) &&
                  this.options.notFoundRoute &&
                  (L = [...L, this.options.notFoundRoute]),
                Object.keys(M).length > 0)
              )
                for (const lt of L) {
                  const P = lt.options.params?.stringify ?? lt.options.stringifyParams;
                  if (P)
                    try {
                      Object.assign(M, P(M));
                    } catch {}
                }
              const H = c.leaveParams
                ? b
                : nu(
                    em({
                      path: b,
                      params: M,
                      decoder: this.pathParamsDecoder,
                      server: this.isServer,
                    }).interpolatedPath,
                  ).path;
              let D = S;
              if (c._includeValidateSearch && this.options.search?.strict) {
                const lt = {};
                (L.forEach((P) => {
                  if (P.options.validateSearch)
                    try {
                      Object.assign(lt, qi(P.options.validateSearch, { ...lt, ...D }));
                    } catch {}
                }),
                  (D = lt));
              }
              ((D = Ep({
                search: D,
                dest: d,
                destRoutes: L,
                _includeValidateSearch: c._includeValidateSearch,
              })),
                (D = il(S, D)));
              const Y = this.options.stringifySearch(D),
                X = d.hash === !0 ? v.hash : d.hash ? qa(d.hash, v.hash) : void 0,
                V = X ? `#${X}` : "";
              let k = d.state === !0 ? v.state : d.state ? qa(d.state, v.state) : {};
              k = cl(v.state, k);
              const W = `${H}${Y}${V}`;
              let w,
                J,
                K = !1;
              if (this.rewrite) {
                const lt = new URL(W, this.origin),
                  P = zm(this.rewrite, lt);
                ((w = lt.href.replace(lt.origin, "")),
                  P.origin !== this.origin
                    ? ((J = P.href), (K = !0))
                    : (J = P.pathname + P.search + P.hash));
              } else ((w = U0(W)), (J = w));
              return {
                publicHref: J,
                href: w,
                pathname: H,
                search: D,
                searchStr: Y,
                state: k,
                hash: X ?? "",
                external: K,
                unmaskOnReload: d.unmaskOnReload,
              };
            },
            f = (d = {}, v) => {
              const p = o(d);
              let y = v ? o(v) : void 0;
              if (!y) {
                const m = Object.create(null);
                if (this.options.routeMasks) {
                  const S = j0(p.pathname, this.processedTree);
                  if (S) {
                    Object.assign(m, S.rawParams);
                    const { from: g, params: b, ...M } = S.route,
                      A =
                        b === !1 || b === null
                          ? Object.create(null)
                          : (b ?? !0) === !0
                            ? m
                            : Object.assign(m, qa(b, m));
                    ((v = { from: c.from, ...M, params: A }), (y = o(v)));
                  }
                }
              }
              return (y && (p.maskedLocation = y), p);
            };
          return c.mask ? f(c, { from: c.from, ...c.mask }) : f(c);
        }),
        (this.commitLocation = async ({ viewTransition: c, ignoreBlocker: o, ...f }) => {
          const d = () => {
              const y = ["key", "__TSR_key", "__TSR_index", "__hashScrollIntoViewOptions"];
              y.forEach((S) => {
                f.state[S] = this.latestLocation.state[S];
              });
              const m = fl(f.state, this.latestLocation.state);
              return (
                y.forEach((S) => {
                  delete f.state[S];
                }),
                m
              );
            },
            v = Ya(this.latestLocation.href) === Ya(f.href);
          let p = this.commitLocationPromise;
          if (
            ((this.commitLocationPromise = cn(() => {
              (p?.resolve(), (p = void 0));
            })),
            v && d())
          )
            this.load();
          else {
            let { maskedLocation: y, hashScrollIntoView: m, ...S } = f;
            (y &&
              ((S = {
                ...y,
                state: {
                  ...y.state,
                  __tempKey: void 0,
                  __tempLocation: {
                    ...S,
                    search: S.searchStr,
                    state: {
                      ...S.state,
                      __tempKey: void 0,
                      __tempLocation: void 0,
                      __TSR_key: void 0,
                      key: void 0,
                    },
                  },
                },
              }),
              (S.unmaskOnReload ?? this.options.unmaskOnReload ?? !1) &&
                (S.state.__tempKey = this.tempLocationKey)),
              (S.state.__hashScrollIntoViewOptions =
                m ?? this.options.defaultHashScrollIntoView ?? !0),
              (this.shouldViewTransition = c),
              this.history[f.replace ? "replace" : "push"](S.publicHref, S.state, {
                ignoreBlocker: o,
              }));
          }
          return (
            (this.resetNextScroll = f.resetScroll ?? !0),
            this.history.subscribers.size || this.load(),
            this.commitLocationPromise
          );
        }),
        (this.buildAndCommitLocation = ({
          replace: c,
          resetScroll: o,
          hashScrollIntoView: f,
          viewTransition: d,
          ignoreBlocker: v,
          href: p,
          ...y
        } = {}) => {
          if (p) {
            const g = this.history.location.state.__TSR_index,
              b = Vi(p, { __TSR_index: c ? g : g + 1 }),
              M = new URL(b.pathname, this.origin);
            ((y.to = Co(this.rewrite, M).pathname),
              (y.search = this.options.parseSearch(b.search)),
              (y.hash = b.hash.slice(1)));
          }
          const m = this.buildLocation({ ...y, _includeValidateSearch: !0 });
          this.pendingBuiltLocation = m;
          const S = this.commitLocation({
            ...m,
            viewTransition: d,
            replace: c,
            resetScroll: o,
            hashScrollIntoView: f,
            ignoreBlocker: v,
          });
          return (
            Promise.resolve().then(() => {
              this.pendingBuiltLocation === m && (this.pendingBuiltLocation = void 0);
            }),
            S
          );
        }),
        (this.navigate = async ({ to: c, reloadDocument: o, href: f, publicHref: d, ...v }) => {
          let p = !1;
          if (f)
            try {
              (new URL(`${f}`), (p = !0));
            } catch {}
          if ((p && !o && (o = !0), o)) {
            if (c !== void 0 || !f) {
              const m = this.buildLocation({ to: c, ...v });
              ((f = f ?? m.publicHref), (d = d ?? m.publicHref));
            }
            const y = !p && d ? d : f;
            if (Gi(y, this.protocolAllowlist)) return Promise.resolve();
            if (!v.ignoreBlocker) {
              const m = this.history.getBlockers?.() ?? [];
              for (const S of m)
                if (
                  S?.blockerFn &&
                  (await S.blockerFn({
                    currentLocation: this.latestLocation,
                    nextLocation: this.latestLocation,
                    action: "PUSH",
                  }))
                )
                  return Promise.resolve();
            }
            return (
              v.replace ? window.location.replace(y) : (window.location.href = y), Promise.resolve()
            );
          }
          return this.buildAndCommitLocation({ ...v, href: f, to: c, _isNavigate: !0 });
        }),
        (this.beforeLoad = () => {
          (this.cancelMatches(), this.updateLatestLocation());
          const c = this.matchRoutes(this.latestLocation),
            o = this.stores.cachedMatchesSnapshot.state.filter(
              (f) => !c.some((d) => d.id === f.id),
            );
          this.batch(() => {
            (this.stores.status.setState(() => "pending"),
              this.stores.statusCode.setState(() => 200),
              this.stores.isLoading.setState(() => !0),
              this.stores.location.setState(() => this.latestLocation),
              this.stores.setPendingMatches(c),
              this.stores.setCachedMatches(o));
          });
        }),
        (this.load = async (c) => {
          let o, f, d;
          const v = this.stores.resolvedLocation.state ?? this.stores.location.state;
          for (
            d = new Promise((y) => {
              this.startTransition(async () => {
                try {
                  this.beforeLoad();
                  const m = this.latestLocation,
                    S = this.stores.resolvedLocation.state,
                    g = un(m, S);
                  (this.stores.redirect.state || this.emit({ type: "onBeforeNavigate", ...g }),
                    this.emit({ type: "onBeforeLoad", ...g }),
                    await im({
                      router: this,
                      sync: c?.sync,
                      forceStaleReload: v.href === m.href,
                      matches: this.stores.pendingMatchesSnapshot.state,
                      location: m,
                      updateMatch: this.updateMatch,
                      onReady: async () => {
                        this.startTransition(() => {
                          this.startViewTransition(async () => {
                            let b = null,
                              M = null,
                              A = null,
                              L = null;
                            this.batch(() => {
                              const H = this.stores.pendingMatchesSnapshot.state,
                                D = H.length,
                                Y = this.stores.activeMatchesSnapshot.state;
                              b = D
                                ? Y.filter((k) => !this.stores.pendingMatchStoresById.has(k.id))
                                : null;
                              const X = new Set();
                              for (const k of this.stores.pendingMatchStoresById.values())
                                k.routeId && X.add(k.routeId);
                              const V = new Set();
                              for (const k of this.stores.activeMatchStoresById.values())
                                k.routeId && V.add(k.routeId);
                              ((M = D ? Y.filter((k) => !X.has(k.routeId)) : null),
                                (A = D ? H.filter((k) => !V.has(k.routeId)) : null),
                                (L = D ? H.filter((k) => V.has(k.routeId)) : Y),
                                this.stores.isLoading.setState(() => !1),
                                this.stores.loadedAt.setState(() => Date.now()),
                                D &&
                                  (this.stores.setActiveMatches(H),
                                  this.stores.setPendingMatches([]),
                                  this.stores.setCachedMatches([
                                    ...this.stores.cachedMatchesSnapshot.state,
                                    ...b.filter(
                                      (k) =>
                                        k.status !== "error" &&
                                        k.status !== "notFound" &&
                                        k.status !== "redirected",
                                    ),
                                  ]),
                                  this.clearExpiredCache()));
                            });
                            for (const [H, D] of [
                              [M, "onLeave"],
                              [A, "onEnter"],
                              [L, "onStay"],
                            ])
                              if (H)
                                for (const Y of H) this.looseRoutesById[Y.routeId].options[D]?.(Y);
                          });
                        });
                      },
                    }));
                } catch (m) {
                  re(m)
                    ? ((o = m), this.navigate({ ...o.options, replace: !0, ignoreBlocker: !0 }))
                    : le(m) && (f = m);
                  const S = o
                    ? o.status
                    : f
                      ? 404
                      : this.stores.activeMatchesSnapshot.state.some((g) => g.status === "error")
                        ? 500
                        : 200;
                  this.batch(() => {
                    (this.stores.statusCode.setState(() => S),
                      this.stores.redirect.setState(() => o));
                  });
                }
                (this.latestLoadPromise === d &&
                  (this.commitLocationPromise?.resolve(),
                  (this.latestLoadPromise = void 0),
                  (this.commitLocationPromise = void 0)),
                  y());
              });
            }),
              this.latestLoadPromise = d,
              await d;
            this.latestLoadPromise && d !== this.latestLoadPromise;
          )
            await this.latestLoadPromise;
          let p;
          (this.hasNotFoundMatch()
            ? (p = 404)
            : this.stores.activeMatchesSnapshot.state.some((y) => y.status === "error") &&
              (p = 500),
            p !== void 0 && this.stores.statusCode.setState(() => p));
        }),
        (this.startViewTransition = (c) => {
          const o = this.shouldViewTransition ?? this.options.defaultViewTransition;
          if (
            ((this.shouldViewTransition = void 0),
            o &&
              typeof document < "u" &&
              "startViewTransition" in document &&
              typeof document.startViewTransition == "function")
          ) {
            let f;
            if (typeof o == "object" && this.isViewTransitionTypesSupported) {
              const d = this.latestLocation,
                v = this.stores.resolvedLocation.state,
                p = typeof o.types == "function" ? o.types(un(d, v)) : o.types;
              if (p === !1) {
                c();
                return;
              }
              f = { update: c, types: p };
            } else f = c;
            document.startViewTransition(f);
          } else c();
        }),
        (this.updateMatch = (c, o) => {
          this.startTransition(() => {
            const f = this.stores.pendingMatchStoresById.get(c);
            if (f) {
              f.setState(o);
              return;
            }
            const d = this.stores.activeMatchStoresById.get(c);
            if (d) {
              d.setState(o);
              return;
            }
            const v = this.stores.cachedMatchStoresById.get(c);
            if (v) {
              const p = o(v.state);
              p.status === "redirected"
                ? this.stores.cachedMatchStoresById.delete(c) &&
                  this.stores.cachedMatchesId.setState((y) => y.filter((m) => m !== c))
                : v.setState(() => p);
            }
          });
        }),
        (this.getMatch = (c) =>
          this.stores.cachedMatchStoresById.get(c)?.state ??
          this.stores.pendingMatchStoresById.get(c)?.state ??
          this.stores.activeMatchStoresById.get(c)?.state),
        (this.invalidate = (c) => {
          const o = (f) =>
            (c?.filter?.(f) ?? !0)
              ? {
                  ...f,
                  invalid: !0,
                  ...(c?.forcePending || f.status === "error" || f.status === "notFound"
                    ? { status: "pending", error: void 0 }
                    : void 0),
                }
              : f;
          return (
            this.batch(() => {
              (this.stores.setActiveMatches(this.stores.activeMatchesSnapshot.state.map(o)),
                this.stores.setCachedMatches(this.stores.cachedMatchesSnapshot.state.map(o)),
                this.stores.setPendingMatches(this.stores.pendingMatchesSnapshot.state.map(o)));
            }),
            (this.shouldViewTransition = !1),
            this.load({ sync: c?.sync })
          );
        }),
        (this.getParsedLocationHref = (c) => c.publicHref || "/"),
        (this.resolveRedirect = (c) => {
          const o = c.headers.get("Location");
          if (!c.options.href || c.options._builtLocation) {
            const f = c.options._builtLocation ?? this.buildLocation(c.options),
              d = this.getParsedLocationHref(f);
            ((c.options.href = d), c.headers.set("Location", d));
          } else if (o)
            try {
              const f = new URL(o);
              if (this.origin && f.origin === this.origin) {
                const d = f.pathname + f.search + f.hash;
                ((c.options.href = d), c.headers.set("Location", d));
              }
            } catch {}
          if (
            c.options.href &&
            !c.options._builtLocation &&
            Gi(c.options.href, this.protocolAllowlist)
          )
            throw new Error("Redirect blocked: unsafe protocol");
          return (c.headers.get("Location") || c.headers.set("Location", c.options.href), c);
        }),
        (this.clearCache = (c) => {
          const o = c?.filter;
          o !== void 0
            ? this.stores.setCachedMatches(
                this.stores.cachedMatchesSnapshot.state.filter((f) => !o(f)),
              )
            : this.stores.setCachedMatches([]);
        }),
        (this.clearExpiredCache = () => {
          const c = Date.now(),
            o = (f) => {
              const d = this.looseRoutesById[f.routeId];
              if (!d.options.loader) return !0;
              const v =
                (f.preload
                  ? (d.options.preloadGcTime ?? this.options.defaultPreloadGcTime)
                  : (d.options.gcTime ?? this.options.defaultGcTime)) ?? 300 * 1e3;
              return f.status === "error" ? !0 : c - f.updatedAt >= v;
            };
          this.clearCache({ filter: o });
        }),
        (this.loadRouteChunk = du),
        (this.preloadRoute = async (c) => {
          const o = c._builtLocation ?? this.buildLocation(c);
          let f = this.matchRoutes(o, { throwOnError: !0, preload: !0, dest: c });
          const d = new Set([
              ...this.stores.matchesId.state,
              ...this.stores.pendingMatchesId.state,
            ]),
            v = new Set([...d, ...this.stores.cachedMatchesId.state]),
            p = f.filter((y) => !v.has(y.id));
          if (p.length) {
            const y = this.stores.cachedMatchesSnapshot.state;
            this.stores.setCachedMatches([...y, ...p]);
          }
          try {
            return (
              (f = await im({
                router: this,
                matches: f,
                location: o,
                preload: !0,
                updateMatch: (y, m) => {
                  d.has(y) ? (f = f.map((S) => (S.id === y ? m(S) : S))) : this.updateMatch(y, m);
                },
              })),
              f
            );
          } catch (y) {
            if (re(y))
              return y.options.reloadDocument
                ? void 0
                : await this.preloadRoute({ ...y.options, _fromLocation: o });
            le(y) || console.error(y);
            return;
          }
        }),
        (this.matchRoute = (c, o) => {
          const f = {
              ...c,
              to: c.to ? this.resolvePathWithBase(c.from || "", c.to) : void 0,
              params: c.params || {},
              leaveParams: !0,
            },
            d = this.buildLocation(f);
          if (o?.pending && this.stores.status.state !== "pending") return !1;
          const v = (o?.pending === void 0 ? !this.stores.isLoading.state : o.pending)
              ? this.latestLocation
              : this.stores.resolvedLocation.state || this.stores.location.state,
            p = q0(
              d.pathname,
              o?.caseSensitive ?? !1,
              o?.fuzzy ?? !1,
              v.pathname,
              this.processedTree,
            );
          return !p || (c.params && !fl(p.rawParams, c.params, { partial: !0 }))
            ? !1
            : (o?.includeSearch ?? !0)
              ? fl(v.search, d.search, { partial: !0 })
                ? p.rawParams
                : !1
              : p.rawParams;
        }),
        (this.hasNotFoundMatch = () =>
          this.stores.activeMatchesSnapshot.state.some(
            (c) => c.status === "notFound" || c.globalNotFound,
          )),
        (this.getStoreConfig = s),
        this.update({
          defaultPreloadDelay: 50,
          defaultPendingMs: 1e3,
          defaultPendingMinMs: 500,
          context: void 0,
          ...u,
          caseSensitive: u.caseSensitive ?? !1,
          notFoundMode: u.notFoundMode ?? "fuzzy",
          stringifySearch: u.stringifySearch ?? up,
          parseSearch: u.parseSearch ?? np,
          protocolAllowlist: u.protocolAllowlist ?? L0,
        }),
        typeof document < "u" && (self.__TSR_ROUTER__ = this));
    }
    isShell() {
      return !!this.options.isShell;
    }
    isPrerendering() {
      return !!this.options.isPrerendering;
    }
    get state() {
      return this.stores.__store.state;
    }
    setRoutes({ routesById: u, routesByPath: s, processedTree: c }) {
      ((this.routesById = u), (this.routesByPath = s), (this.processedTree = c));
      const o = this.options.notFoundRoute;
      o && (o.init({ originalIndex: 99999999999 }), (this.routesById[o.id] = o));
    }
    get looseRoutesById() {
      return this.routesById;
    }
    getParentContext(u) {
      return u?.id
        ? (u.context ?? this.options.context ?? void 0)
        : (this.options.context ?? void 0);
    }
    matchRoutesInternal(u, s) {
      const c = this.getMatchedRoutes(u.pathname),
        { foundRoute: o, routeParams: f, parsedParams: d } = c;
      let { matchedRoutes: v } = c,
        p = !1;
      (o ? o.path !== "/" && f["**"] : Ya(u.pathname)) &&
        (this.options.notFoundRoute ? (v = [...v, this.options.notFoundRoute]) : (p = !0));
      const y = p ? zp(this.options.notFoundMode, v) : void 0,
        m = new Array(v.length),
        S = new Map();
      for (const g of this.stores.activeMatchStoresById.values())
        g.routeId && S.set(g.routeId, g.state);
      for (let g = 0; g < v.length; g++) {
        const b = v[g],
          M = m[g - 1];
        let A, L, H;
        {
          const pt = M?.search ?? u.search,
            Ht = M?._strictSearch ?? void 0;
          try {
            const At = qi(b.options.validateSearch, { ...pt }) ?? void 0;
            ((A = { ...pt, ...At }), (L = { ...Ht, ...At }), (H = void 0));
          } catch (At) {
            let U = At;
            if ((At instanceof Zi || (U = new Zi(At.message, { cause: At })), s?.throwOnError))
              throw U;
            ((A = pt), (L = {}), (H = U));
          }
        }
        const D = b.options.loaderDeps?.({ search: A }) ?? "",
          Y = D ? JSON.stringify(D) : "",
          { interpolatedPath: X, usedParams: V } = em({
            path: b.fullPath,
            params: f,
            decoder: this.pathParamsDecoder,
            server: this.isServer,
          }),
          k = b.id + X + Y,
          W = this.getMatch(k),
          w = S.get(b.id),
          J = W?._strictParams ?? V;
        let K;
        if (!W)
          try {
            rm(b, V, d, J);
          } catch (pt) {
            if (
              (le(pt) || re(pt) ? (K = pt) : (K = new Mp(pt.message, { cause: pt })),
              s?.throwOnError)
            )
              throw K;
          }
        Object.assign(f, J);
        const lt = w ? "stay" : "enter";
        let P;
        if (W)
          P = {
            ...W,
            cause: lt,
            params: w?.params ?? f,
            _strictParams: J,
            search: il(w ? w.search : W.search, A),
            _strictSearch: L,
          };
        else {
          const pt =
            b.options.loader || b.options.beforeLoad || b.lazyFn || Dm(b) ? "pending" : "success";
          P = {
            id: k,
            ssr: b.options.ssr,
            index: g,
            routeId: b.id,
            params: w?.params ?? f,
            _strictParams: J,
            pathname: X,
            updatedAt: Date.now(),
            search: w ? il(w.search, A) : A,
            _strictSearch: L,
            searchError: void 0,
            status: pt,
            isFetching: !1,
            error: void 0,
            paramsError: K,
            __routeContext: void 0,
            _nonReactive: { loadPromise: cn() },
            __beforeLoadContext: void 0,
            context: {},
            abortController: new AbortController(),
            fetchCount: 0,
            cause: lt,
            loaderDeps: w ? cl(w.loaderDeps, D) : D,
            invalid: !1,
            preload: !1,
            links: void 0,
            scripts: void 0,
            headScripts: void 0,
            meta: void 0,
            staticData: b.options.staticData || {},
            fullPath: b.fullPath,
          };
        }
        (s?.preload || (P.globalNotFound = y === b.id), (P.searchError = H));
        const ft = this.getParentContext(M);
        ((P.context = { ...ft, ...P.__routeContext, ...P.__beforeLoadContext }), (m[g] = P));
      }
      for (let g = 0; g < m.length; g++) {
        const b = m[g],
          M = this.looseRoutesById[b.routeId],
          A = this.getMatch(b.id),
          L = S.get(b.routeId);
        if (((b.params = L ? il(L.params, f) : f), !A)) {
          const H = m[g - 1],
            D = this.getParentContext(H);
          if (M.options.context) {
            const Y = {
              deps: b.loaderDeps,
              params: b.params,
              context: D ?? {},
              location: u,
              navigate: (X) => this.navigate({ ...X, _fromLocation: u }),
              buildLocation: this.buildLocation,
              cause: b.cause,
              abortController: b.abortController,
              preload: !!b.preload,
              matches: m,
              routeId: M.id,
            };
            b.__routeContext = M.options.context(Y) ?? void 0;
          }
          b.context = { ...D, ...b.__routeContext, ...b.__beforeLoadContext };
        }
      }
      return m;
    }
    matchRoutesLightweight(u) {
      const {
          matchedRoutes: s,
          routeParams: c,
          parsedParams: o,
        } = this.getMatchedRoutes(u.pathname),
        f = ou(s),
        d = { ...u.search };
      for (const S of s)
        try {
          Object.assign(d, qi(S.options.validateSearch, d));
        } catch {}
      const v = ou(this.stores.matchesId.state),
        p = v && this.stores.activeMatchStoresById.get(v)?.state,
        y = p && p.routeId === f.id && p.pathname === u.pathname;
      let m;
      if (y) m = p.params;
      else {
        const S = Object.assign(Object.create(null), c);
        for (const g of s)
          try {
            rm(g, c, o ?? {}, S);
          } catch {}
        m = S;
      }
      return { matchedRoutes: s, fullPath: f.fullPath, search: d, params: m };
    }
  },
  Zi = class extends Error {},
  Mp = class extends Error {};
function Tp(u) {
  return {
    loadedAt: 0,
    isLoading: !1,
    isTransitioning: !1,
    status: "idle",
    resolvedLocation: void 0,
    location: u,
    matches: [],
    statusCode: 200,
  };
}
function qi(u, s) {
  if (u == null) return {};
  if ("~standard" in u) {
    const c = u["~standard"].validate(s);
    if (c instanceof Promise) throw new Zi("Async validation not supported");
    if (c.issues) throw new Zi(JSON.stringify(c.issues, void 0, 2), { cause: c });
    return c.value;
  }
  return "parse" in u ? u.parse(s) : typeof u == "function" ? u(s) : {};
}
function Rp({ pathname: u, routesById: s, processedTree: c }) {
  const o = Object.create(null),
    f = Ya(u);
  let d, v;
  const p = w0(f, c, !0);
  return (
    p &&
      ((d = p.route),
      Object.assign(o, p.rawParams),
      (v = Object.assign(Object.create(null), p.parsedParams))),
    { matchedRoutes: p?.branch || [s.__root__], routeParams: o, foundRoute: d, parsedParams: v }
  );
}
function Ep({ search: u, dest: s, destRoutes: c, _includeValidateSearch: o }) {
  return Ap(c)(u, s, o ?? !1);
}
function Ap(u) {
  const s = { dest: null, _includeValidateSearch: !1, middlewares: [] };
  for (const f of u) {
    if ("search" in f.options)
      f.options.search?.middlewares && s.middlewares.push(...f.options.search.middlewares);
    else if (f.options.preSearchFilters || f.options.postSearchFilters) {
      const d = ({ search: v, next: p }) => {
        let y = v;
        "preSearchFilters" in f.options &&
          f.options.preSearchFilters &&
          (y = f.options.preSearchFilters.reduce((S, g) => g(S), v));
        const m = p(y);
        return "postSearchFilters" in f.options && f.options.postSearchFilters
          ? f.options.postSearchFilters.reduce((S, g) => g(S), m)
          : m;
      };
      s.middlewares.push(d);
    }
    if (f.options.validateSearch) {
      const d = ({ search: v, next: p }) => {
        const y = p(v);
        if (!s._includeValidateSearch) return y;
        try {
          return { ...y, ...(qi(f.options.validateSearch, y) ?? void 0) };
        } catch {
          return y;
        }
      };
      s.middlewares.push(d);
    }
  }
  const c = ({ search: f }) => {
    const d = s.dest;
    return d.search ? (d.search === !0 ? f : qa(d.search, f)) : {};
  };
  s.middlewares.push(c);
  const o = (f, d, v) => {
    if (f >= v.length) return d;
    const p = v[f];
    return p({ search: d, next: (m) => o(f + 1, m, v) });
  };
  return function (d, v, p) {
    return ((s.dest = v), (s._includeValidateSearch = p), o(0, d, s.middlewares));
  };
}
function zp(u, s) {
  if (u !== "root")
    for (let c = s.length - 1; c >= 0; c--) {
      const o = s[c];
      if (o.children) return o.id;
    }
  return rl;
}
function rm(u, s, c, o) {
  const f = u.options.params?.parse ?? u.options.parseParams;
  if (f)
    if (u.options.skipRouteOnParseError) for (const d in s) d in c && (o[d] = c[d]);
    else {
      const d = f(o);
      Object.assign(o, d);
    }
}
var Op = "Error preloading route! ☝️",
  Lm = class {
    get to() {
      return this._to;
    }
    get id() {
      return this._id;
    }
    get path() {
      return this._path;
    }
    get fullPath() {
      return this._fullPath;
    }
    constructor(u) {
      if (
        ((this.init = (s) => {
          this.originalIndex = s.originalIndex;
          const c = this.options,
            o = !c?.path && !c?.id;
          ((this.parentRoute = this.options.getParentRoute?.()),
            o ? (this._path = rl) : this.parentRoute || fa());
          let f = o ? rl : c?.path;
          f && f !== "/" && (f = Em(f));
          const d = c?.id || f;
          let v = o ? rl : Hi([this.parentRoute.id === "__root__" ? "" : this.parentRoute.id, d]);
          (f === "__root__" && (f = "/"), v !== "__root__" && (v = Hi(["/", v])));
          const p = v === "__root__" ? "/" : Hi([this.parentRoute.fullPath, f]);
          ((this._path = f), (this._id = v), (this._fullPath = p), (this._to = Ya(p)));
        }),
        (this.addChildren = (s) => this._addFileChildren(s)),
        (this._addFileChildren = (s) => (
          Array.isArray(s) && (this.children = s),
          typeof s == "object" && s !== null && (this.children = Object.values(s)),
          this
        )),
        (this._addFileTypes = () => this),
        (this.updateLoader = (s) => (Object.assign(this.options, s), this)),
        (this.update = (s) => (Object.assign(this.options, s), this)),
        (this.lazy = (s) => ((this.lazyFn = s), this)),
        (this.redirect = (s) => sp({ from: this.fullPath, ...s })),
        (this.options = u || {}),
        (this.isRoot = !u?.getParentRoute),
        u?.id && u?.path)
      )
        throw new Error("Route cannot have both an 'id' and a 'path' option.");
    }
  },
  xp = class extends Lm {
    constructor(u) {
      super(u);
    }
  };
function wo(u) {
  const s = u.errorComponent ?? Yo;
  return I.jsx(Cp, {
    getResetKey: u.getResetKey,
    onCatch: u.onCatch,
    children: ({ error: c, reset: o }) =>
      c ? nt.createElement(s, { error: c, reset: o }) : u.children,
  });
}
var Cp = class extends nt.Component {
  constructor(...u) {
    (super(...u), (this.state = { error: null }));
  }
  static getDerivedStateFromProps(u) {
    return { resetKey: u.getResetKey() };
  }
  static getDerivedStateFromError(u) {
    return { error: u };
  }
  reset() {
    this.setState({ error: null });
  }
  componentDidUpdate(u, s) {
    s.error && s.resetKey !== this.state.resetKey && this.reset();
  }
  componentDidCatch(u, s) {
    this.props.onCatch && this.props.onCatch(u, s);
  }
  render() {
    return this.props.children({
      error: this.state.resetKey !== this.props.getResetKey() ? null : this.state.error,
      reset: () => {
        this.reset();
      },
    });
  }
};
function Yo({ error: u }) {
  const [s, c] = nt.useState(!1);
  return I.jsxs("div", {
    style: { padding: ".5rem", maxWidth: "100%" },
    children: [
      I.jsxs("div", {
        style: { display: "flex", alignItems: "center", gap: ".5rem" },
        children: [
          I.jsx("strong", { style: { fontSize: "1rem" }, children: "Something went wrong!" }),
          I.jsx("button", {
            style: {
              appearance: "none",
              fontSize: ".6em",
              border: "1px solid currentColor",
              padding: ".1rem .2rem",
              fontWeight: "bold",
              borderRadius: ".25rem",
            },
            onClick: () => c((o) => !o),
            children: s ? "Hide Error" : "Show Error",
          }),
        ],
      }),
      I.jsx("div", { style: { height: ".25rem" } }),
      s
        ? I.jsx("div", {
            children: I.jsx("pre", {
              style: {
                fontSize: ".7em",
                border: "1px solid red",
                borderRadius: ".25rem",
                padding: ".3rem",
                color: "red",
                overflow: "auto",
              },
              children: u.message ? I.jsx("code", { children: u.message }) : null,
            }),
          })
        : null,
    ],
  });
}
function Dp({ children: u, fallback: s = null }) {
  return Um() ? I.jsx(su.Fragment, { children: u }) : I.jsx(su.Fragment, { children: s });
}
function Um() {
  return su.useSyncExternalStore(
    Lp,
    () => !0,
    () => !1,
  );
}
function Lp() {
  return () => {};
}
var Bm = nt.createContext(null);
function Le(u) {
  return nt.useContext(Bm);
}
var Wi = nt.createContext(void 0),
  Up = nt.createContext(void 0),
  Nt = ((u) => (
    (u[(u.None = 0)] = "None"),
    (u[(u.Mutable = 1)] = "Mutable"),
    (u[(u.Watching = 2)] = "Watching"),
    (u[(u.RecursedCheck = 4)] = "RecursedCheck"),
    (u[(u.Recursed = 8)] = "Recursed"),
    (u[(u.Dirty = 16)] = "Dirty"),
    (u[(u.Pending = 32)] = "Pending"),
    u
  ))(Nt || {});
function Bp({ update: u, notify: s, unwatched: c }) {
  return { link: o, unlink: f, propagate: d, checkDirty: v, shallowPropagate: p };
  function o(m, S, g) {
    const b = S.depsTail;
    if (b !== void 0 && b.dep === m) return;
    const M = b !== void 0 ? b.nextDep : S.deps;
    if (M !== void 0 && M.dep === m) {
      ((M.version = g), (S.depsTail = M));
      return;
    }
    const A = m.subsTail;
    if (A !== void 0 && A.version === g && A.sub === S) return;
    const L =
      (S.depsTail =
      m.subsTail =
        { version: g, dep: m, sub: S, prevDep: b, nextDep: M, prevSub: A, nextSub: void 0 });
    (M !== void 0 && (M.prevDep = L),
      b !== void 0 ? (b.nextDep = L) : (S.deps = L),
      A !== void 0 ? (A.nextSub = L) : (m.subs = L));
  }
  function f(m, S = m.sub) {
    const g = m.dep,
      b = m.prevDep,
      M = m.nextDep,
      A = m.nextSub,
      L = m.prevSub;
    return (
      M !== void 0 ? (M.prevDep = b) : (S.depsTail = b),
      b !== void 0 ? (b.nextDep = M) : (S.deps = M),
      A !== void 0 ? (A.prevSub = L) : (g.subsTail = L),
      L !== void 0 ? (L.nextSub = A) : (g.subs = A) === void 0 && c(g),
      M
    );
  }
  function d(m) {
    let S = m.nextSub,
      g;
    t: do {
      const b = m.sub;
      let M = b.flags;
      if (
        (M & 60
          ? M & 12
            ? M & 4
              ? !(M & 48) && y(m, b)
                ? ((b.flags = M | 40), (M &= 1))
                : (M = 0)
              : (b.flags = (M & -9) | 32)
            : (M = 0)
          : (b.flags = M | 32),
        M & 2 && s(b),
        M & 1)
      ) {
        const A = b.subs;
        if (A !== void 0) {
          const L = (m = A).nextSub;
          L !== void 0 && ((g = { value: S, prev: g }), (S = L));
          continue;
        }
      }
      if ((m = S) !== void 0) {
        S = m.nextSub;
        continue;
      }
      for (; g !== void 0; )
        if (((m = g.value), (g = g.prev), m !== void 0)) {
          S = m.nextSub;
          continue t;
        }
      break;
    } while (!0);
  }
  function v(m, S) {
    let g,
      b = 0,
      M = !1;
    t: do {
      const A = m.dep,
        L = A.flags;
      if (S.flags & 16) M = !0;
      else if ((L & 17) === 17) {
        if (u(A)) {
          const H = A.subs;
          (H.nextSub !== void 0 && p(H), (M = !0));
        }
      } else if ((L & 33) === 33) {
        ((m.nextSub !== void 0 || m.prevSub !== void 0) && (g = { value: m, prev: g }),
          (m = A.deps),
          (S = A),
          ++b);
        continue;
      }
      if (!M) {
        const H = m.nextDep;
        if (H !== void 0) {
          m = H;
          continue;
        }
      }
      for (; b--; ) {
        const H = S.subs,
          D = H.nextSub !== void 0;
        if ((D ? ((m = g.value), (g = g.prev)) : (m = H), M)) {
          if (u(S)) {
            (D && p(H), (S = m.sub));
            continue;
          }
          M = !1;
        } else S.flags &= -33;
        S = m.sub;
        const Y = m.nextDep;
        if (Y !== void 0) {
          m = Y;
          continue t;
        }
      }
      return M;
    } while (!0);
  }
  function p(m) {
    do {
      const S = m.sub,
        g = S.flags;
      (g & 48) === 32 && ((S.flags = g | 16), (g & 6) === 2 && s(S));
    } while ((m = m.nextSub) !== void 0);
  }
  function y(m, S) {
    let g = S.depsTail;
    for (; g !== void 0; ) {
      if (g === m) return !0;
      g = g.prevDep;
    }
    return !1;
  }
}
function Go(u, s, c) {
  const o = typeof u == "object",
    f = o ? u : void 0;
  return {
    next: (o ? u.next : u)?.bind(f),
    error: (o ? u.error : s)?.bind(f),
    complete: (o ? u.complete : c)?.bind(f),
  };
}
const Lo = [];
let wi = 0;
const {
  link: dm,
  unlink: Np,
  propagate: Hp,
  checkDirty: Nm,
  shallowPropagate: hm,
} = Bp({
  update(u) {
    return u._update();
  },
  notify(u) {
    ((Lo[Uo++] = u), (u.flags &= ~Nt.Watching));
  },
  unwatched(u) {
    u.depsTail !== void 0 && ((u.depsTail = void 0), (u.flags = Nt.Mutable | Nt.Dirty), Ki(u));
  },
});
let Ni = 0,
  Uo = 0,
  Qe,
  Bo = 0;
function Hm(u) {
  try {
    (++Bo, u());
  } finally {
    --Bo || jm();
  }
}
function Ki(u) {
  const s = u.depsTail;
  let c = s !== void 0 ? s.nextDep : u.deps;
  for (; c !== void 0; ) c = Np(c, u);
}
function jm() {
  if (!(Bo > 0)) {
    for (; Ni < Uo; ) {
      const u = Lo[Ni];
      ((Lo[Ni++] = void 0), u.notify());
    }
    ((Ni = 0), (Uo = 0));
  }
}
function qm(u, s) {
  const c = typeof u == "function",
    o = u,
    f = {
      _snapshot: c ? void 0 : u,
      subs: void 0,
      subsTail: void 0,
      deps: void 0,
      depsTail: void 0,
      flags: c ? Nt.None : Nt.Mutable,
      get() {
        return (Qe !== void 0 && dm(f, Qe, wi), f._snapshot);
      },
      subscribe(d) {
        const v = Go(d),
          p = { current: !1 },
          y = jp(() => {
            (f.get(), p.current ? v.next?.(f._snapshot) : (p.current = !0));
          });
        return {
          unsubscribe: () => {
            y.stop();
          },
        };
      },
      _update(d) {
        const v = Qe,
          p = Object.is;
        if (c) ((Qe = f), ++wi, (f.depsTail = void 0));
        else if (d === void 0) return !1;
        c && (f.flags = Nt.Mutable | Nt.RecursedCheck);
        try {
          const y = f._snapshot,
            m = typeof d == "function" ? d(y) : d === void 0 && c ? o(y) : d;
          return y === void 0 || !p(y, m) ? ((f._snapshot = m), !0) : !1;
        } finally {
          ((Qe = v), c && (f.flags &= ~Nt.RecursedCheck), Ki(f));
        }
      },
    };
  return (
    c
      ? ((f.flags = Nt.Mutable | Nt.Dirty),
        (f.get = function () {
          const d = f.flags;
          if (d & Nt.Dirty || (d & Nt.Pending && Nm(f.deps, f))) {
            if (f._update()) {
              const v = f.subs;
              v !== void 0 && hm(v);
            }
          } else d & Nt.Pending && (f.flags = d & ~Nt.Pending);
          return (Qe !== void 0 && dm(f, Qe, wi), f._snapshot);
        }))
      : (f.set = function (d) {
          if (f._update(d)) {
            const v = f.subs;
            v !== void 0 && (Hp(v), hm(v), jm());
          }
        }),
    f
  );
}
function jp(u) {
  const s = () => {
      const o = Qe;
      ((Qe = c), ++wi, (c.depsTail = void 0), (c.flags = Nt.Watching | Nt.RecursedCheck));
      try {
        return u();
      } finally {
        ((Qe = o), (c.flags &= ~Nt.RecursedCheck), Ki(c));
      }
    },
    c = {
      deps: void 0,
      depsTail: void 0,
      subs: void 0,
      subsTail: void 0,
      flags: Nt.Watching | Nt.RecursedCheck,
      notify() {
        const o = this.flags;
        o & Nt.Dirty || (o & Nt.Pending && Nm(this.deps, this)) ? s() : (this.flags = Nt.Watching);
      },
      stop() {
        ((this.flags = Nt.None), (this.depsTail = void 0), Ki(this));
      },
    };
  return (s(), c);
}
class qp {
  constructor(s) {
    this.atom = qm(s);
  }
  setState(s) {
    this.atom.set(s);
  }
  get state() {
    return this.atom.get();
  }
  get() {
    return this.state;
  }
  subscribe(s) {
    return this.atom.subscribe(Go(s));
  }
}
class wp {
  constructor(s) {
    this.atom = qm(s);
  }
  get state() {
    return this.atom.get();
  }
  get() {
    return this.state;
  }
  subscribe(s) {
    return this.atom.subscribe(Go(s));
  }
}
function mm(u) {
  return typeof u == "function" ? new wp(u) : new qp(u);
}
var Ro = { exports: {} },
  Eo = {},
  Ao = { exports: {} },
  zo = {};
var vm;
function Yp() {
  if (vm) return zo;
  vm = 1;
  var u = hu();
  function s(g, b) {
    return (g === b && (g !== 0 || 1 / g === 1 / b)) || (g !== g && b !== b);
  }
  var c = typeof Object.is == "function" ? Object.is : s,
    o = u.useState,
    f = u.useEffect,
    d = u.useLayoutEffect,
    v = u.useDebugValue;
  function p(g, b) {
    var M = b(),
      A = o({ inst: { value: M, getSnapshot: b } }),
      L = A[0].inst,
      H = A[1];
    return (
      d(
        function () {
          ((L.value = M), (L.getSnapshot = b), y(L) && H({ inst: L }));
        },
        [g, M, b],
      ),
      f(
        function () {
          return (
            y(L) && H({ inst: L }),
            g(function () {
              y(L) && H({ inst: L });
            })
          );
        },
        [g],
      ),
      v(M),
      M
    );
  }
  function y(g) {
    var b = g.getSnapshot;
    g = g.value;
    try {
      var M = b();
      return !c(g, M);
    } catch {
      return !0;
    }
  }
  function m(g, b) {
    return b();
  }
  var S =
    typeof window > "u" ||
    typeof window.document > "u" ||
    typeof window.document.createElement > "u"
      ? m
      : p;
  return (
    (zo.useSyncExternalStore = u.useSyncExternalStore !== void 0 ? u.useSyncExternalStore : S), zo
  );
}
var ym;
function Gp() {
  return (ym || ((ym = 1), (Ao.exports = Yp())), Ao.exports);
}
var pm;
function Xp() {
  if (pm) return Eo;
  pm = 1;
  var u = hu(),
    s = Gp();
  function c(m, S) {
    return (m === S && (m !== 0 || 1 / m === 1 / S)) || (m !== m && S !== S);
  }
  var o = typeof Object.is == "function" ? Object.is : c,
    f = s.useSyncExternalStore,
    d = u.useRef,
    v = u.useEffect,
    p = u.useMemo,
    y = u.useDebugValue;
  return (
    (Eo.useSyncExternalStoreWithSelector = function (m, S, g, b, M) {
      var A = d(null);
      if (A.current === null) {
        var L = { hasValue: !1, value: null };
        A.current = L;
      } else L = A.current;
      A = p(
        function () {
          function D(W) {
            if (!Y) {
              if (((Y = !0), (X = W), (W = b(W)), M !== void 0 && L.hasValue)) {
                var w = L.value;
                if (M(w, W)) return (V = w);
              }
              return (V = W);
            }
            if (((w = V), o(X, W))) return w;
            var J = b(W);
            return M !== void 0 && M(w, J) ? ((X = W), w) : ((X = W), (V = J));
          }
          var Y = !1,
            X,
            V,
            k = g === void 0 ? null : g;
          return [
            function () {
              return D(S());
            },
            k === null
              ? void 0
              : function () {
                  return D(k());
                },
          ];
        },
        [S, g, b, M],
      );
      var H = f(m, A[0], A[1]);
      return (
        v(
          function () {
            ((L.hasValue = !0), (L.value = H));
          },
          [H],
        ),
        y(H),
        H
      );
    }),
    Eo
  );
}
var gm;
function Qp() {
  return (gm || ((gm = 1), (Ro.exports = Xp())), Ro.exports);
}
var Vp = Qp();
function Zp(u, s) {
  return u === s;
}
function _e(u, s, c = Zp) {
  const o = nt.useCallback(
      (v) => {
        if (!u) return () => {};
        const { unsubscribe: p } = u.subscribe(v);
        return p;
      },
      [u],
    ),
    f = nt.useCallback(() => u?.get(), [u]);
  return Vp.useSyncExternalStoreWithSelector(o, f, f, s, c);
}
var Kp = { state: void 0, get: () => {}, subscribe: () => () => {} };
function hl(u) {
  const s = Le(),
    c = nt.useContext(u.from ? Up : Wi),
    o = u.from ?? c,
    f = o
      ? u.from
        ? s.stores.getMatchStoreByRouteId(o)
        : s.stores.activeMatchStoresById.get(o)
      : void 0,
    d = nt.useRef(void 0);
  return _e(f ?? Kp, (v) => {
    if (((u.shouldThrow ?? !0) && !v && fa(), v === void 0)) return;
    const p = u.select ? u.select(v) : v;
    if (u.structuralSharing ?? s.options.defaultStructuralSharing) {
      const y = cl(d.current, p);
      return ((d.current = y), y);
    }
    return p;
  });
}
function wm(u) {
  return hl({
    from: u.from,
    strict: u.strict,
    structuralSharing: u.structuralSharing,
    select: (s) => (u.select ? u.select(s.loaderData) : s.loaderData),
  });
}
function Ym(u) {
  const { select: s, ...c } = u;
  return hl({ ...c, select: (o) => (s ? s(o.loaderDeps) : o.loaderDeps) });
}
function Gm(u) {
  return hl({
    from: u.from,
    shouldThrow: u.shouldThrow,
    structuralSharing: u.structuralSharing,
    strict: u.strict,
    select: (s) => {
      const c = u.strict === !1 ? s.params : s._strictParams;
      return u.select ? u.select(c) : c;
    },
  });
}
function Xm(u) {
  return hl({
    from: u.from,
    strict: u.strict,
    shouldThrow: u.shouldThrow,
    structuralSharing: u.structuralSharing,
    select: (s) => (u.select ? u.select(s.search) : s.search),
  });
}
function Qm(u) {
  const s = Le();
  return nt.useCallback((c) => s.navigate({ ...c, from: c.from ?? u?.from }), [u?.from, s]);
}
function Vm(u) {
  return hl({ ...u, select: (s) => (u.select ? u.select(s.context) : s.context) });
}
var Jp = Mm();
function kp(u, s) {
  const c = Le(),
    o = A0(s),
    {
      activeProps: f,
      inactiveProps: d,
      activeOptions: v,
      to: p,
      preload: y,
      preloadDelay: m,
      hashScrollIntoView: S,
      replace: g,
      startTransition: b,
      resetScroll: M,
      viewTransition: A,
      children: L,
      target: H,
      disabled: D,
      style: Y,
      className: X,
      onClick: V,
      onBlur: k,
      onFocus: W,
      onMouseEnter: w,
      onMouseLeave: J,
      onTouchStart: K,
      ignoreBlocker: lt,
      params: P,
      search: ft,
      hash: pt,
      state: Ht,
      mask: At,
      reloadDocument: U,
      unsafeRelative: G,
      from: et,
      _fromLocation: Mt,
      ...St
    } = u,
    T = Um(),
    j = nt.useMemo(
      () => u,
      [
        c,
        u.from,
        u._fromLocation,
        u.hash,
        u.to,
        u.search,
        u.params,
        u.state,
        u.mask,
        u.unsafeRelative,
      ],
    ),
    Q = _e(
      c.stores.location,
      (rt) => rt,
      (rt, te) => rt.href === te.href,
    ),
    Z = nt.useMemo(() => {
      const rt = { _fromLocation: Q, ...j };
      return c.buildLocation(rt);
    }, [c, Q, j]),
    ut = Z.maskedLocation ? Z.maskedLocation.publicHref : Z.publicHref,
    ot = Z.maskedLocation ? Z.maskedLocation.external : Z.external,
    mt = nt.useMemo(() => tg(ut, ot, c.history, D), [D, ot, ut, c.history]),
    wt = nt.useMemo(() => {
      if (mt?.external) return Gi(mt.href, c.protocolAllowlist) ? void 0 : mt.href;
      if (!eg(p) && !(typeof p != "string" || p.indexOf(":") === -1))
        try {
          return (new URL(p), Gi(p, c.protocolAllowlist) ? void 0 : p);
        } catch {}
    }, [p, mt, c.protocolAllowlist]),
    Dt = nt.useMemo(() => {
      if (wt) return !1;
      if (v?.exact) {
        if (!Z0(Q.pathname, Z.pathname, c.basepath)) return !1;
      } else {
        const rt = Xi(Q.pathname, c.basepath),
          te = Xi(Z.pathname, c.basepath);
        if (!(rt.startsWith(te) && (rt.length === te.length || rt[te.length] === "/"))) return !1;
      }
      return (v?.includeSearch ?? !0) &&
        !fl(Q.search, Z.search, { partial: !v?.exact, ignoreUndefined: !v?.explicitUndefined })
        ? !1
        : v?.includeHash
          ? T && Q.hash === Z.hash
          : !0;
    }, [
      v?.exact,
      v?.explicitUndefined,
      v?.includeHash,
      v?.includeSearch,
      Q,
      wt,
      T,
      Z.hash,
      Z.pathname,
      Z.search,
      c.basepath,
    ]),
    je = Dt ? (qa(f, {}) ?? Wp) : Oo,
    Ve = Dt ? Oo : (qa(d, {}) ?? Oo),
    ml = [X, je.className, Ve.className].filter(Boolean).join(" "),
    sn = (Y || je.style || Ve.style) && { ...Y, ...je.style, ...Ve.style },
    [Ze, vl] = nt.useState(!1),
    yl = nt.useRef(!1),
    ra = u.reloadDocument || wt ? !1 : (y ?? c.options.defaultPreload),
    pl = m ?? c.options.defaultPreloadDelay ?? 0,
    Ue = nt.useCallback(() => {
      c.preloadRoute({ ...j, _builtLocation: Z }).catch((rt) => {
        (console.warn(rt), console.warn(Op));
      });
    }, [c, j, Z]);
  (E0(
    o,
    nt.useCallback(
      (rt) => {
        rt?.isIntersecting && Ue();
      },
      [Ue],
    ),
    Ip,
    { disabled: !!D || ra !== "viewport" },
  ),
    nt.useEffect(() => {
      yl.current || (!D && ra === "render" && (Ue(), (yl.current = !0)));
    }, [D, Ue, ra]));
  const on = (rt) => {
    const te = rt.currentTarget.getAttribute("target"),
      qe = H !== void 0 ? H : te;
    if (!D && !ag(rt) && !rt.defaultPrevented && (!qe || qe === "_self") && rt.button === 0) {
      (rt.preventDefault(),
        Jp.flushSync(() => {
          vl(!0);
        }));
      const vu = c.subscribe("onResolved", () => {
        (vu(), vl(!1));
      });
      c.navigate({
        ...j,
        replace: g,
        resetScroll: M,
        hashScrollIntoView: S,
        startTransition: b,
        viewTransition: A,
        ignoreBlocker: lt,
      });
    }
  };
  if (wt)
    return {
      ...St,
      ref: o,
      href: wt,
      ...(L && { children: L }),
      ...(H && { target: H }),
      ...(D && { disabled: D }),
      ...(Y && { style: Y }),
      ...(X && { className: X }),
      ...(V && { onClick: V }),
      ...(k && { onBlur: k }),
      ...(W && { onFocus: W }),
      ...(w && { onMouseEnter: w }),
      ...(J && { onMouseLeave: J }),
      ...(K && { onTouchStart: K }),
    };
  const gl = (rt) => {
      if (D || ra !== "intent") return;
      if (!pl) {
        Ue();
        return;
      }
      const te = rt.currentTarget;
      if (cu.has(te)) return;
      const qe = setTimeout(() => {
        (cu.delete(te), Ue());
      }, pl);
      cu.set(te, qe);
    },
    Fi = (rt) => {
      D || ra !== "intent" || Ue();
    },
    mu = (rt) => {
      if (D || !ra || !pl) return;
      const te = rt.currentTarget,
        qe = cu.get(te);
      qe && (clearTimeout(qe), cu.delete(te));
    };
  return {
    ...St,
    ...je,
    ...Ve,
    href: mt?.href,
    ref: o,
    onClick: ln([V, on]),
    onBlur: ln([k, mu]),
    onFocus: ln([W, gl]),
    onMouseEnter: ln([w, gl]),
    onMouseLeave: ln([J, mu]),
    onTouchStart: ln([K, Fi]),
    disabled: !!D,
    target: H,
    ...(sn && { style: sn }),
    ...(ml && { className: ml }),
    ...(D && Fp),
    ...(Dt && Pp),
    ...(T && Ze && $p),
  };
}
var Oo = {},
  Wp = { className: "active" },
  Fp = { role: "link", "aria-disabled": !0 },
  Pp = { "data-status": "active", "aria-current": "page" },
  $p = { "data-transitioning": "transitioning" },
  cu = new WeakMap(),
  Ip = { rootMargin: "100px" },
  ln = (u) => (s) => {
    for (const c of u)
      if (c) {
        if (s.defaultPrevented) return;
        c(s);
      }
  };
function tg(u, s, c, o) {
  if (!o) return s ? { href: u, external: !0 } : { href: c.createHref(u) || "/", external: !1 };
}
function eg(u) {
  if (typeof u != "string") return !1;
  const s = u.charCodeAt(0);
  return s === 47 ? u.charCodeAt(1) !== 47 : s === 46;
}
var Zm = nt.forwardRef((u, s) => {
  const { _asChild: c, ...o } = u,
    { type: f, ...d } = kp(o, s),
    v =
      typeof o.children == "function"
        ? o.children({ isActive: d["data-status"] === "active" })
        : o.children;
  if (!c) {
    const { disabled: p, ...y } = d;
    return nt.createElement("a", y, v);
  }
  return nt.createElement(c, d, v);
});
function ag(u) {
  return !!(u.metaKey || u.altKey || u.ctrlKey || u.shiftKey);
}
var lg = class extends Lm {
  constructor(s) {
    (super(s),
      (this.useMatch = (c) =>
        hl({ select: c?.select, from: this.id, structuralSharing: c?.structuralSharing })),
      (this.useRouteContext = (c) => Vm({ ...c, from: this.id })),
      (this.useSearch = (c) =>
        Xm({ select: c?.select, structuralSharing: c?.structuralSharing, from: this.id })),
      (this.useParams = (c) =>
        Gm({ select: c?.select, structuralSharing: c?.structuralSharing, from: this.id })),
      (this.useLoaderDeps = (c) => Ym({ ...c, from: this.id })),
      (this.useLoaderData = (c) => wm({ ...c, from: this.id })),
      (this.useNavigate = () => Qm({ from: this.fullPath })),
      (this.Link = su.forwardRef((c, o) => I.jsx(Zm, { ref: o, from: this.fullPath, ...c }))));
  }
};
function ng(u) {
  return new lg(u);
}
var ug = class extends xp {
  constructor(u) {
    (super(u),
      (this.useMatch = (s) =>
        hl({ select: s?.select, from: this.id, structuralSharing: s?.structuralSharing })),
      (this.useRouteContext = (s) => Vm({ ...s, from: this.id })),
      (this.useSearch = (s) =>
        Xm({ select: s?.select, structuralSharing: s?.structuralSharing, from: this.id })),
      (this.useParams = (s) =>
        Gm({ select: s?.select, structuralSharing: s?.structuralSharing, from: this.id })),
      (this.useLoaderDeps = (s) => Ym({ ...s, from: this.id })),
      (this.useLoaderData = (s) => wm({ ...s, from: this.id })),
      (this.useNavigate = () => Qm({ from: this.fullPath })),
      (this.Link = su.forwardRef((s, c) => I.jsx(Zm, { ref: c, from: this.fullPath, ...s }))));
  }
};
function ig(u) {
  return new ug(u);
}
function cg(u) {
  return new sg(u, { silent: !0 }).createRoute;
}
var sg = class {
  constructor(u, s) {
    ((this.path = u),
      (this.createRoute = (c) => {
        const o = ng(c);
        return ((o.isRoot = !1), o);
      }),
      (this.silent = s?.silent));
  }
};
function og(u) {
  const s = Le(),
    c = `not-found-${_e(s.stores.location, (o) => o.pathname)}-${_e(s.stores.status, (o) => o)}`;
  return I.jsx(wo, {
    getResetKey: () => c,
    onCatch: (o, f) => {
      if (le(o)) u.onCatch?.(o, f);
      else throw o;
    },
    errorComponent: ({ error: o }) => {
      if (le(o)) return u.fallback?.(o);
      throw o;
    },
    children: u.children,
  });
}
function fg() {
  return I.jsx("p", { children: "Not Found" });
}
function nn(u) {
  return I.jsx(I.Fragment, { children: u.children });
}
function Km(u, s, c) {
  return s.options.notFoundComponent
    ? I.jsx(s.options.notFoundComponent, { ...c })
    : u.options.defaultNotFoundComponent
      ? I.jsx(u.options.defaultNotFoundComponent, { ...c })
      : I.jsx(fg, {});
}
function rg() {
  return (Le().isScrollRestoring, null);
}
var Jm = nt.memo(function ({ matchId: s }) {
  const c = Le(),
    o = c.stores.activeMatchStoresById.get(s);
  o || fa();
  const f = _e(c.stores.loadedAt, (v) => v),
    d = _e(o, (v) => v);
  return I.jsx(dg, {
    router: c,
    matchId: s,
    resetKey: f,
    matchState: nt.useMemo(() => {
      const v = d.routeId,
        p = c.routesById[v].parentRoute?.id;
      return { routeId: v, ssr: d.ssr, _displayPending: d._displayPending, parentRouteId: p };
    }, [d._displayPending, d.routeId, d.ssr, c.routesById]),
  });
});
function dg({ router: u, matchId: s, resetKey: c, matchState: o }) {
  const f = u.routesById[o.routeId],
    d = f.options.pendingComponent ?? u.options.defaultPendingComponent,
    v = d ? I.jsx(d, {}) : null,
    p = f.options.errorComponent ?? u.options.defaultErrorComponent,
    y = f.options.onCatch ?? u.options.defaultOnCatch,
    m = f.isRoot
      ? (f.options.notFoundComponent ?? u.options.notFoundRoute?.options.component)
      : f.options.notFoundComponent,
    S = o.ssr === !1 || o.ssr === "data-only",
    g =
      (!f.isRoot || f.options.wrapInSuspense || S) &&
      (f.options.wrapInSuspense ?? d ?? (f.options.errorComponent?.preload || S))
        ? nt.Suspense
        : nn,
    b = p ? wo : nn,
    M = m ? og : nn;
  return I.jsxs(f.isRoot ? (f.options.shellComponent ?? nn) : nn, {
    children: [
      I.jsx(Wi.Provider, {
        value: s,
        children: I.jsx(g, {
          fallback: v,
          children: I.jsx(b, {
            getResetKey: () => c,
            errorComponent: p || Yo,
            onCatch: (A, L) => {
              if (le(A)) throw A;
              y?.(A, L);
            },
            children: I.jsx(M, {
              fallback: (A) => {
                if (!m || (A.routeId && A.routeId !== o.routeId) || (!A.routeId && !f.isRoot))
                  throw A;
                return nt.createElement(m, A);
              },
              children:
                S || o._displayPending
                  ? I.jsx(Dp, { fallback: v, children: I.jsx(Sm, { matchId: s }) })
                  : I.jsx(Sm, { matchId: s }),
            }),
          }),
        }),
      }),
      o.parentRouteId === rl && u.options.scrollRestoration
        ? I.jsxs(I.Fragment, { children: [I.jsx(hg, {}), I.jsx(rg, {})] })
        : null,
    ],
  });
}
function hg() {
  const u = Le(),
    s = nt.useRef(void 0);
  return I.jsx(
    "script",
    {
      suppressHydrationWarning: !0,
      ref: (c) => {
        c &&
          (s.current === void 0 || s.current.href !== u.latestLocation.href) &&
          (u.emit({
            type: "onRendered",
            ...un(u.stores.location.state, u.stores.resolvedLocation.state),
          }),
          (s.current = u.latestLocation));
      },
    },
    u.latestLocation.state.__TSR_key,
  );
}
var Sm = nt.memo(function ({ matchId: s }) {
    const c = Le(),
      o = c.stores.activeMatchStoresById.get(s);
    o || fa();
    const f = _e(o, (m) => m),
      d = f.routeId,
      v = c.routesById[d],
      p = nt.useMemo(() => {
        const m = (c.routesById[d].options.remountDeps ?? c.options.defaultRemountDeps)?.({
          routeId: d,
          loaderDeps: f.loaderDeps,
          params: f._strictParams,
          search: f._strictSearch,
        });
        return m ? JSON.stringify(m) : void 0;
      }, [
        d,
        f.loaderDeps,
        f._strictParams,
        f._strictSearch,
        c.options.defaultRemountDeps,
        c.routesById,
      ]),
      y = nt.useMemo(() => {
        const m = v.options.component ?? c.options.defaultComponent;
        return m ? I.jsx(m, {}, p) : I.jsx(km, {});
      }, [p, v.options.component, c.options.defaultComponent]);
    if (f._displayPending) throw c.getMatch(f.id)?._nonReactive.displayPendingPromise;
    if (f._forcePending) throw c.getMatch(f.id)?._nonReactive.minPendingPromise;
    if (f.status === "pending") {
      const m = v.options.pendingMinMs ?? c.options.defaultPendingMinMs;
      if (m) {
        const S = c.getMatch(f.id);
        if (S && !S._nonReactive.minPendingPromise) {
          const g = cn();
          ((S._nonReactive.minPendingPromise = g),
            setTimeout(() => {
              (g.resolve(), (S._nonReactive.minPendingPromise = void 0));
            }, m));
        }
      }
      throw c.getMatch(f.id)?._nonReactive.loadPromise;
    }
    if (f.status === "notFound") return (le(f.error) || fa(), Km(c, v, f.error));
    if (f.status === "redirected")
      throw (re(f.error) || fa(), c.getMatch(f.id)?._nonReactive.loadPromise);
    if (f.status === "error") throw f.error;
    return y;
  }),
  km = nt.memo(function () {
    const s = Le(),
      c = nt.useContext(Wi);
    let o,
      f = !1,
      d;
    {
      const m = c ? s.stores.activeMatchStoresById.get(c) : void 0;
      (([o, f] = _e(m, (S) => [S?.routeId, S?.globalNotFound ?? !1])),
        (d = _e(s.stores.matchesId, (S) => S[S.findIndex((g) => g === c) + 1])));
    }
    const v = o ? s.routesById[o] : void 0,
      p = s.options.defaultPendingComponent ? I.jsx(s.options.defaultPendingComponent, {}) : null;
    if (f) return (v || fa(), Km(s, v, void 0));
    if (!d) return null;
    const y = I.jsx(Jm, { matchId: d });
    return o === rl ? I.jsx(nt.Suspense, { fallback: p, children: y }) : y;
  });
function mg() {
  const u = Le(),
    s = nt.useRef({ router: u, mounted: !1 }),
    [c, o] = nt.useState(!1),
    f = _e(u.stores.isLoading, (g) => g),
    d = _e(u.stores.hasPendingMatches, (g) => g),
    v = yo(f),
    p = f || c || d,
    y = yo(p),
    m = f || d,
    S = yo(m);
  return (
    (u.startTransition = (g) => {
      (o(!0),
        nt.startTransition(() => {
          (g(), o(!1));
        }));
    }),
    nt.useEffect(() => {
      const g = u.history.subscribe(u.load),
        b = u.buildLocation({
          to: u.latestLocation.pathname,
          search: !0,
          params: !0,
          hash: !0,
          state: !0,
          _includeValidateSearch: !0,
        });
      return (
        Ya(u.latestLocation.publicHref) !== Ya(b.publicHref) &&
          u.commitLocation({ ...b, replace: !0 }),
        () => {
          g();
        }
      );
    }, [u, u.history]),
    Ui(() => {
      if ((typeof window < "u" && u.ssr) || (s.current.router === u && s.current.mounted)) return;
      ((s.current = { router: u, mounted: !0 }),
        (async () => {
          try {
            await u.load();
          } catch (b) {
            console.error(b);
          }
        })());
    }, [u]),
    Ui(() => {
      v &&
        !f &&
        u.emit({ type: "onLoad", ...un(u.stores.location.state, u.stores.resolvedLocation.state) });
    }, [v, u, f]),
    Ui(() => {
      S &&
        !m &&
        u.emit({
          type: "onBeforeRouteMount",
          ...un(u.stores.location.state, u.stores.resolvedLocation.state),
        });
    }, [m, S, u]),
    Ui(() => {
      if (y && !p) {
        const g = un(u.stores.location.state, u.stores.resolvedLocation.state);
        (u.emit({ type: "onResolved", ...g }),
          Hm(() => {
            (u.stores.status.setState(() => "idle"),
              u.stores.resolvedLocation.setState(() => u.stores.location.state));
          }),
          g.hrefChanged && ep(u));
      }
    }, [p, y, u]),
    null
  );
}
function vg() {
  const u = Le(),
    s = u.routesById[rl].options.pendingComponent ?? u.options.defaultPendingComponent,
    c = s ? I.jsx(s, {}) : null,
    o = I.jsxs(typeof document < "u" && u.ssr ? nn : nt.Suspense, {
      fallback: c,
      children: [I.jsx(mg, {}), I.jsx(yg, {})],
    });
  return u.options.InnerWrap ? I.jsx(u.options.InnerWrap, { children: o }) : o;
}
function yg() {
  const u = Le(),
    s = _e(u.stores.firstMatchId, (f) => f),
    c = _e(u.stores.loadedAt, (f) => f),
    o = s ? I.jsx(Jm, { matchId: s }) : null;
  return I.jsx(Wi.Provider, {
    value: s,
    children: u.options.disableGlobalCatchBoundary
      ? o
      : I.jsx(wo, { getResetKey: () => c, errorComponent: Yo, onCatch: void 0, children: o }),
  });
}
var pg = (u) => ({ createMutableStore: mm, createReadonlyStore: mm, batch: Hm }),
  gg = (u) => new Sg(u),
  Sg = class extends _p {
    constructor(u) {
      super(u, pg);
    }
  };
function bg({ router: u, children: s, ...c }) {
  Object.keys(c).length > 0 &&
    u.update({ ...u.options, ...c, context: { ...u.options.context, ...c.context } });
  const o = I.jsx(Bm.Provider, { value: u, children: s });
  return u.options.Wrap ? I.jsx(u.options.Wrap, { children: o }) : o;
}
function _g({ router: u, ...s }) {
  return I.jsx(bg, { router: u, ...s, children: I.jsx(vg, {}) });
}
const Wm = ig({ component: () => I.jsx(I.Fragment, { children: I.jsx(km, {}) }) }),
  Mg = cg("/")({ component: Tg });
function Tg() {
  return I.jsxs("div", {
    style: { padding: "2rem", fontFamily: "system-ui" },
    children: [
      I.jsx("h1", { children: "🏥 Khanect OMNI Health" }),
      I.jsx("p", { children: "Vite + TanStack Router is running!" }),
      I.jsx("p", { children: "Phase 1: Foundation ✓" }),
    ],
  });
}
const Rg = Mg.update({ id: "/", path: "/", getParentRoute: () => Wm }),
  Eg = { IndexRoute: Rg },
  Ag = Wm._addFileChildren(Eg)._addFileTypes(),
  zg = gg({ routeTree: Ag }),
  bm = document.getElementById("root");
bm.innerHTML ||
  R0.createRoot(bm).render(I.jsx(nt.StrictMode, { children: I.jsx(_g, { router: zg }) }));
