"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __commonJS = (cb, mod) => function __require2() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // ../src/node_modules/dxf-json/dist/cjs/bundle.cjs
  var require_bundle = __commonJS({
    "../src/node_modules/dxf-json/dist/cjs/bundle.cjs"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      var e;
      var r;
      var a;
      var t;
      var n;
      var o;
      var s;
      var i;
      var c;
      var d;
      var l;
      var p;
      var u;
      var m;
      var f;
      var h;
      var E;
      var b;
      var x;
      var g;
      var I;
      var y;
      var D;
      var T;
      var S;
      var O;
      var A;
      var C;
      var L;
      var N;
      var P;
      var v;
      var M;
      var _;
      var F;
      var k;
      var w;
      var R;
      var V;
      var B;
      var U;
      var G;
      var H;
      var j;
      var W;
      var Y;
      var X;
      var z;
      var K;
      var Z;
      var $;
      var J;
      var q;
      var Q;
      var ee;
      var er;
      var ea;
      var et;
      var en;
      var eo;
      var es;
      var ei;
      var ec;
      var ed;
      var el;
      var ep;
      var eu;
      var em;
      var ef;
      var eh;
      var eE;
      var eb;
      var ex;
      var eg;
      var eI;
      var ey;
      var eD;
      var eT = ((e = {})[e.None = 0] = "None", e[e.Anonymous = 1] = "Anonymous", e[e.NonConstant = 2] = "NonConstant", e[e.Xref = 4] = "Xref", e[e.XrefOverlay = 8] = "XrefOverlay", e[e.ExternallyDependent = 16] = "ExternallyDependent", e[e.ResolvedOrDependent = 32] = "ResolvedOrDependent", e[e.ReferencedXref = 64] = "ReferencedXref", e);
      var eS = ((r = {})[r.BYBLOCK = 0] = "BYBLOCK", r[r.BYLAYER = 256] = "BYLAYER", r);
      var eO = Math.PI / 24;
      var eA = ((a = {})[a.Rotated = 0] = "Rotated", a[a.Aligned = 1] = "Aligned", a[a.Angular = 2] = "Angular", a[a.Diameter = 3] = "Diameter", a[a.Radius = 4] = "Radius", a[a.Angular3Point = 5] = "Angular3Point", a[a.Ordinate = 6] = "Ordinate", a[a.ReferenceIsExclusive = 32] = "ReferenceIsExclusive", a[a.IsOrdinateXTypeFlag = 64] = "IsOrdinateXTypeFlag", a[a.IsCustomTextPositionFlag = 128] = "IsCustomTextPositionFlag", a);
      var eC = ((t = {})[t.TopLeft = 1] = "TopLeft", t[t.TopCenter = 2] = "TopCenter", t[t.TopRight = 3] = "TopRight", t[t.MiddleLeft = 4] = "MiddleLeft", t[t.MiddleCenter = 5] = "MiddleCenter", t[t.MiddleRight = 6] = "MiddleRight", t[t.BottomLeft = 7] = "BottomLeft", t[t.BottomCenter = 8] = "BottomCenter", t[t.BottomRight = 9] = "BottomRight", t);
      var eL = ((n = {})[n.AtLeast = 1] = "AtLeast", n[n.Exact = 2] = "Exact", n);
      var eN = ((o = {})[o.Center = 0] = "Center", o[o.Above = 1] = "Above", o[o.Outside = 2] = "Outside", o[o.JIS = 3] = "JIS", o[o.Below = 4] = "Below", o);
      var eP = ((s = {})[s.WithDimension = 0] = "WithDimension", s[s.AddLeader = 1] = "AddLeader", s[s.Independent = 2] = "Independent", s);
      var ev = ((i = {})[i.BothOutside = 0] = "BothOutside", i[i.ArrowFirst = 1] = "ArrowFirst", i[i.TextFirst = 2] = "TextFirst", i[i.Auto = 3] = "Auto", i);
      var eM = ((c = {})[c.Feet = 0] = "Feet", c[c.None = 1] = "None", c[c.Inch = 2] = "Inch", c[c.FeetAndInch = 3] = "FeetAndInch", c[c.Leading = 4] = "Leading", c[c.Trailing = 8] = "Trailing", c[c.LeadingAndTrailing = 12] = "LeadingAndTrailing", c);
      var e_ = ((d = {})[d.None = 0] = "None", d[d.Leading = 1] = "Leading", d[d.Trailing = 2] = "Trailing", d[d.LeadingAndTrailing = 3] = "LeadingAndTrailing", d);
      var eF = ((l = {})[l.Center = 0] = "Center", l[l.First = 1] = "First", l[l.Second = 2] = "Second", l[l.OverFirst = 3] = "OverFirst", l[l.OverSecond = 4] = "OverSecond", l);
      var ek = ((p = {})[p.Bottom = 0] = "Bottom", p[p.Center = 1] = "Center", p[p.Top = 2] = "Top", p);
      var ew = ((u = {})[u.None = 0] = "None", u[u.UseDrawingBackground = 1] = "UseDrawingBackground", u[u.Custom = 2] = "Custom", u);
      var eR = ((m = {})[m.Horizontal = 0] = "Horizontal", m[m.Diagonal = 1] = "Diagonal", m[m.NotStacked = 2] = "NotStacked", m);
      var eV = ((f = {})[f.Scientific = 1] = "Scientific", f[f.Decimal = 2] = "Decimal", f[f.Engineering = 3] = "Engineering", f[f.Architectural = 4] = "Architectural", f[f.Fractional = 5] = "Fractional", f[f.WindowDesktop = 6] = "WindowDesktop", f);
      var eB = ((h = {})[h.Decimal = 0] = "Decimal", h[h.DegreesMinutesSecond = 1] = "DegreesMinutesSecond", h[h.Gradian = 2] = "Gradian", h[h.Radian = 3] = "Radian", h);
      var eU = ((E = {})[E.PatternFill = 0] = "PatternFill", E[E.SolidFill = 1] = "SolidFill", E);
      var eG = ((b = {})[b.NonAssociative = 0] = "NonAssociative", b[b.Associative = 1] = "Associative", b);
      var eH = ((x = {})[x.Normal = 0] = "Normal", x[x.Outer = 1] = "Outer", x[x.Ignore = 2] = "Ignore", x);
      var ej = ((g = {})[g.UserDefined = 0] = "UserDefined", g[g.Predefined = 1] = "Predefined", g[g.Custom = 2] = "Custom", g);
      var eW = ((I = {})[I.NotAnnotated = 0] = "NotAnnotated", I[I.Annotated = 1] = "Annotated", I);
      var eY = ((y = {})[y.Solid = 0] = "Solid", y[y.Gradient = 1] = "Gradient", y);
      var eX = ((D = {})[D.TwoColor = 0] = "TwoColor", D[D.OneColor = 1] = "OneColor", D);
      var ez = ((T = {})[T.Default = 0] = "Default", T[T.External = 1] = "External", T[T.Polyline = 2] = "Polyline", T[T.Derived = 4] = "Derived", T[T.Textbox = 8] = "Textbox", T[T.Outermost = 16] = "Outermost", T);
      var eK = ((S = {})[S.Line = 1] = "Line", S[S.Circular = 2] = "Circular", S[S.Elliptic = 3] = "Elliptic", S[S.Spline = 4] = "Spline", S);
      var eZ = ((O = {})[O.Off = 0] = "Off", O[O.Solid = 1] = "Solid", O[O.Dashed = 2] = "Dashed", O[O.Dotted = 3] = "Dotted", O[O.ShotDash = 4] = "ShotDash", O[O.MediumDash = 5] = "MediumDash", O[O.LongDash = 6] = "LongDash", O[O.DoubleShortDash = 7] = "DoubleShortDash", O[O.DoubleMediumDash = 8] = "DoubleMediumDash", O[O.DoubleLongDash = 9] = "DoubleLongDash", O[O.DoubleMediumLongDash = 10] = "DoubleMediumLongDash", O[O.SparseDot = 11] = "SparseDot", O);
      var e$ = { DRAGVS: "NULL", INTERFERECOLOR: 1, INTERFEREOBJVS: "Conceptual", INTERFEREVPVS: "3d Wireframe", OBSLTYPE: eZ.Off, SHADEDIF: 70 };
      var eJ = ((A = {})[A.Standard = -3] = "Standard", A[A.ByLayer = -2] = "ByLayer", A[A.ByBlock = -1] = "ByBlock", A);
      var eq = ((C = {})[C.English = 0] = "English", C[C.Metric = 1] = "Metric", C);
      var eQ = ((L = {})[L.PERSPECTIVE_MODE = 1] = "PERSPECTIVE_MODE", L[L.FRONT_CLIPPING = 2] = "FRONT_CLIPPING", L[L.BACK_CLIPPING = 4] = "BACK_CLIPPING", L[L.UCS_FOLLOW = 8] = "UCS_FOLLOW", L[L.FRONT_CLIP_NOT_AT_EYE = 16] = "FRONT_CLIP_NOT_AT_EYE", L[L.UCS_ICON_VISIBILITY = 32] = "UCS_ICON_VISIBILITY", L[L.UCS_ICON_AT_ORIGIN = 64] = "UCS_ICON_AT_ORIGIN", L[L.FAST_ZOOM = 128] = "FAST_ZOOM", L[L.SNAP_MODE = 256] = "SNAP_MODE", L[L.GRID_MODE = 512] = "GRID_MODE", L[L.ISOMETRIC_SNAP_STYLE = 1024] = "ISOMETRIC_SNAP_STYLE", L[L.HIDE_PLOT_MODE = 2048] = "HIDE_PLOT_MODE", L[L.K_ISO_PAIR_TOP = 4096] = "K_ISO_PAIR_TOP", L[L.K_ISO_PAIR_RIGHT = 8192] = "K_ISO_PAIR_RIGHT", L[L.VIEWPORT_ZOOM_LOCKING = 16384] = "VIEWPORT_ZOOM_LOCKING", L[L.UNUSED = 32768] = "UNUSED", L[L.NON_RECTANGULAR_CLIPPING = 65536] = "NON_RECTANGULAR_CLIPPING", L[L.VIEWPORT_OFF = 131072] = "VIEWPORT_OFF", L[L.GRID_BEYOND_DRAWING_LIMITS = 262144] = "GRID_BEYOND_DRAWING_LIMITS", L[L.ADAPTIVE_GRID_DISPLAY = 524288] = "ADAPTIVE_GRID_DISPLAY", L[L.SUBDIVISION_BELOW_SPACING = 1048576] = "SUBDIVISION_BELOW_SPACING", L[L.GRID_FOLLOWS_WORKPLANE = 2097152] = "GRID_FOLLOWS_WORKPLANE", L);
      var e0 = ((N = {})[N.OPTIMIZED_2D = 0] = "OPTIMIZED_2D", N[N.WIREFRAME = 1] = "WIREFRAME", N[N.HIDDEN_LINE = 2] = "HIDDEN_LINE", N[N.FLAT_SHADED = 3] = "FLAT_SHADED", N[N.GOURAUD_SHADED = 4] = "GOURAUD_SHADED", N[N.FLAT_SHADED_WITH_WIREFRAME = 5] = "FLAT_SHADED_WITH_WIREFRAME", N[N.GOURAUD_SHADED_WITH_WIREFRAME = 6] = "GOURAUD_SHADED_WITH_WIREFRAME", N);
      var e1 = ((P = {})[P.UCS_UNCHANGED = 0] = "UCS_UNCHANGED", P[P.HAS_OWN_UCS = 1] = "HAS_OWN_UCS", P);
      var e2 = ((v = {})[v.NON_ORTHOGRAPHIC = 0] = "NON_ORTHOGRAPHIC", v[v.TOP = 1] = "TOP", v[v.BOTTOM = 2] = "BOTTOM", v[v.FRONT = 3] = "FRONT", v[v.BACK = 4] = "BACK", v[v.LEFT = 5] = "LEFT", v[v.RIGHT = 6] = "RIGHT", v);
      var e4 = ((M = {})[M.ONE_DISTANT_LIGHT = 0] = "ONE_DISTANT_LIGHT", M[M.TWO_DISTANT_LIGHTS = 1] = "TWO_DISTANT_LIGHTS", M);
      var e3 = ((_ = {})[_.ByLayer = 0] = "ByLayer", _[_.ByBlock = 1] = "ByBlock", _[_.ByDictionaryDefault = 2] = "ByDictionaryDefault", _[_.ByObject = 3] = "ByObject", _);
      var e7 = ((F = {})[F.NotAllowed = 0] = "NotAllowed", F[F.AllowErase = 1] = "AllowErase", F[F.AllowTransform = 2] = "AllowTransform", F[F.AllowChangeColor = 4] = "AllowChangeColor", F[F.AllowChangeLayer = 8] = "AllowChangeLayer", F[F.AllowChangeLinetype = 16] = "AllowChangeLinetype", F[F.AllowChangeLinetypeScale = 32] = "AllowChangeLinetypeScale", F[F.AllowChangeVisibility = 64] = "AllowChangeVisibility", F[F.AllowClone = 128] = "AllowClone", F[F.AllowChangeLineweight = 256] = "AllowChangeLineweight", F[F.AllowChangePlotStyleName = 512] = "AllowChangePlotStyleName", F[F.AllowAllExceptClone = 895] = "AllowAllExceptClone", F[F.AllowAll = 1023] = "AllowAll", F[F.DisableProxyWarning = 1024] = "DisableProxyWarning", F[F.R13FormatProxy = 32768] = "R13FormatProxy", F);
      function e9(e10, r10, a10) {
        return e10.code === r10 && (null == a10 || e10.value === a10);
      }
      function e5(e10) {
        let r10 = {};
        e10.rewind();
        let a10 = e10.next(), t10 = a10.code;
        if (r10.x = a10.value, (a10 = e10.next()).code !== t10 + 10) throw Error("Expected code for point value to be 20 but got " + a10.code + ".");
        return (r10.y = a10.value, (a10 = e10.next()).code !== t10 + 20) ? e10.rewind() : r10.z = a10.value, r10;
      }
      var e6 = /* @__PURE__ */ Symbol();
      function e8(e10, r10) {
        return (a10, t10, n10) => {
          let o2 = (function(e11, r11 = false) {
            return e11.reduce((e12, a11) => {
              a11.pushContext && e12.push({});
              let t11 = e12[e12.length - 1];
              for (let e13 of "number" == typeof a11.code ? [a11.code] : a11.code) {
                let n11 = t11[e13] ?? (t11[e13] = []);
                a11.isMultiple && n11.length && r11 && console.warn(`Snippet ${n11[n11.length - 1].name} for code(${e13}) is shadowed by ${a11.name}`), n11.push(a11);
              }
              return e12;
            }, [{}]);
          })(e10, t10.debug), s2 = false, i2 = o2.length - 1;
          for (; !e9(a10, 0, "EOF"); ) {
            let e11 = (function(e12, r12, a11) {
              return e12.find((e13, t11) => t11 >= a11 && e13[r12]?.length);
            })(o2, a10.code, i2), r11 = e11?.[a10.code], c2 = r11?.[r11.length - 1];
            if (!e11 || !c2) {
              t10.rewind();
              break;
            }
            c2.isMultiple || e11[a10.code].pop();
            let { name: d2, parser: l2, isMultiple: p2, isReducible: u2 } = c2, m2 = l2?.(a10, t10, n10);
            if (m2 === e6) {
              t10.rewind();
              break;
            }
            if (d2) {
              let [e12, r12] = re(n10, d2);
              p2 && !u2 ? (e12.hasOwnProperty(r12) || (e12[r12] = []), e12[r12].push(m2)) : e12[r12] = m2;
            }
            c2.pushContext && (i2 -= 1), s2 = true, a10 = t10.next();
          }
          if (r10) for (let e11 in r10) n10.hasOwnProperty(e11) || (n10[e11] = (function e12(r11) {
            return null === r11 || "object" != typeof r11 ? r11 : Array.isArray(r11) ? r11.map(e12) : Object.fromEntries(Object.entries(r11).map(([r12, a11]) => [r12, e12(a11)]));
          })(r10[e11]));
          return s2;
        };
      }
      function re(e10, r10) {
        let a10 = r10.split(".");
        if (!a10.length) throw Error("[parserGenerator::getObjectByPath] Invalid empty path");
        let t10 = e10;
        for (let e11 = 0; e11 < a10.length - 1; ++e11) {
          let r11 = rr(a10[e11]), n10 = rr(a10[e11 + 1]);
          Object.prototype.hasOwnProperty.call(t10, r11) || ("number" == typeof n10 ? t10[r11] = [] : t10[r11] = {}), t10 = t10[r11];
        }
        return [t10, rr(a10[a10.length - 1])];
      }
      function rr(e10) {
        let r10 = Number.parseInt(e10);
        return Number.isNaN(r10) ? e10 : r10;
      }
      function ra({ value: e10 }) {
        return e10;
      }
      function rt(e10, r10) {
        return e5(r10);
      }
      function rn({ value: e10 }) {
        return !!e10;
      }
      function ro({ value: e10 }) {
        return e10.trim();
      }
      var rs = [{ code: 281, name: "isEntity", parser: rn }, { code: 280, name: "wasProxy", parser: rn }, { code: 91, name: "instanceCount", parser: ra }, { code: 90, name: "proxyFlag", parser: ra }, { code: 3, name: "appName", parser: ra }, { code: 2, name: "cppClassName", parser: ra }, { code: 1, name: "name", parser: ra }];
      var ri = e8(rs);
      var rc = [{ code: 0, name: "classes", isMultiple: true, parser(e10, r10) {
        if ("CLASS" !== e10.value) return e6;
        e10 = r10.next();
        let a10 = {};
        return ri(e10, r10, a10), a10;
      } }];
      var rd = e8(rc);
      var rl = ((k = {})[k.RayTrace = 0] = "RayTrace", k[k.ShadowMap = 1] = "ShadowMap", k);
      function rp(e10, r10, a10) {
        for (; e9(e10, 102); ) {
          var t10;
          let n10 = e10.value;
          if (e10 = r10.next(), !n10.startsWith("{")) {
            r10.debug && console.warn(`Invalid application group, expected to start with "{" but received: ${n10}`), (function(e11, r11) {
              for (; !e9(e11, 102) && !e9(e11, 0, "EOF"); ) e11 = r11.next();
            })(e10, r10), e10 = r10.next();
            continue;
          }
          let o2 = n10.slice(1).trim();
          a10.extensions ?? (a10.extensions = {}), (t10 = a10.extensions)[o2] ?? (t10[o2] = []), (function(e11, r11, a11) {
            for (; !e9(e11, 102, "}") && !e9(e11, 0, "EOF"); ) a11.push(e11), e11 = r11.next();
          })(e10, r10, a10.extensions[o2]), e10 = r10.next();
        }
        r10.rewind();
      }
      var ru = [{ code: 1001, name: "xdata", isMultiple: true, parser: rf }];
      var rm = /* @__PURE__ */ new Set([1010, 1011, 1012, 1013]);
      function rf(e10, r10) {
        if (!e9(e10, 1001)) throw Error("XData must starts with code 1001");
        let a10 = { appName: e10.value, value: [] };
        e10 = r10.next();
        let t10 = [a10.value];
        for (; !e9(e10, 0, "EOF") && !e9(e10, 1001) && e10.code >= 1e3; ) {
          let a11 = t10[t10.length - 1];
          if (1002 === e10.code) {
            "{" === e10.value ? t10.push([]) : (t10.pop(), t10[t10.length - 1]?.push(a11)), e10 = r10.next();
            continue;
          }
          rm.has(e10.code) ? a11.push(e5(r10)) : a11.push(e10.value), e10 = r10.next();
        }
        return r10.rewind(), a10;
      }
      var rh = class {
        parseEntity(e10, r10) {
          let a10 = {}, t10 = "none", n10 = false;
          for (; !e9(r10, 0, "EOF"); ) {
            switch (r10.code) {
              case 100:
                "AcDbProxyEntity" === r10.value && (a10.subclassMarker = "AcDbProxyEntity", n10 = true);
                break;
              case 90:
                a10.proxyEntityClassId = r10.value, t10 = "none";
                break;
              case 91:
                a10.applicationEntityClassId = r10.value, t10 = "none";
                break;
              case 1:
                n10 && (a10.originalDxfName = String(r10.value));
                break;
              case 92:
              case 160:
                a10.graphicsDataSize = r10.value, t10 = "graphics";
                break;
              case 93:
              case 161:
                a10.entityDataSize = r10.value, t10 = "entity";
                break;
              case 96:
              case 162:
                a10.unknownDataSize = r10.value, t10 = "unknown";
                break;
              case 310:
                "graphics" === t10 ? a10.graphicsData = (a10.graphicsData ?? "") + r10.value : "entity" === t10 && (a10.entityData = (a10.entityData ?? "") + r10.value);
                break;
              case 311:
                "unknown" === t10 && (a10.unknownData = (a10.unknownData ?? "") + r10.value);
                break;
              case 330:
              case 340:
              case 350:
              case 360:
                t10 = "none", n10 ? (a10.linkedObjectIds ?? (a10.linkedObjectIds = [])).push(String(r10.value)) : 330 === r10.code && (a10.ownerBlockRecordSoftId = String(r10.value));
                break;
              case 94:
                t10 = "none";
                break;
              case 95:
                a10.objectDrawingFormat = r10.value;
                break;
              case 70:
                a10.originalDataFormat = r10.value;
                break;
              case 5:
                a10.handle = String(r10.value);
                break;
              case 102:
                rp(r10, e10, a10);
                break;
              case 67:
                a10.isInPaperSpace = !!r10.value;
                break;
              case 8:
                a10.layer = String(r10.value);
                break;
              case 6:
                a10.lineType = String(r10.value);
                break;
              case 347:
                a10.materialObjectHardId = String(r10.value);
                break;
              case 62:
                a10.colorIndex = r10.value;
                break;
              case 370:
                a10.lineweight = r10.value;
                break;
              case 48:
                a10.lineTypeScale = r10.value;
                break;
              case 60:
                a10.isVisible = !!r10.value;
                break;
              case 420:
                a10.color = r10.value;
                break;
              case 430:
                a10.colorName = String(r10.value);
                break;
              case 440:
                a10.transparency = r10.value;
                break;
              case 380:
                a10.plotStyleType = r10.value;
                break;
              case 390:
                a10.plotStyleHardId = String(r10.value);
                break;
              case 284:
                a10.shadowMode = r10.value;
                break;
              case 410:
                a10.layoutTabName = String(r10.value);
                break;
              case 1001:
                (a10.xdata ?? (a10.xdata = [])).push(rf(r10, e10));
                break;
              default:
                return e10.rewind(), a10;
            }
            r10 = e10.next();
          }
          return e10.rewind(), a10;
        }
      };
      (w = "ForEntityName") in rh ? Object.defineProperty(rh, w, { value: "ACAD_PROXY_ENTITY", enumerable: true, configurable: true, writable: true }) : rh[w] = "ACAD_PROXY_ENTITY";
      var rE = ((R = {})[R.ProxyEntity = 498] = "ProxyEntity", R);
      var rb = ((V = {})[V.Dwg = 0] = "Dwg", V[V.Dxf = 1] = "Dxf", V);
      var rx = ((B = {})[B.CAST_AND_RECEIVE = 0] = "CAST_AND_RECEIVE", B[B.CAST = 1] = "CAST", B[B.RECEIVE = 2] = "RECEIVE", B[B.IGNORE = 3] = "IGNORE", B);
      var rg = [...ru, { code: 284, name: "shadowMode", parser: ra }, { code: 390, name: "plotStyleHardId", parser: ra }, { code: 380, name: "plotStyleType", parser: ra }, { code: 440, name: "transparency", parser: ra }, { code: 430, name: "colorName", parser: ra }, { code: 420, name: "color", parser: ra }, { code: 310, name: "proxyEntity", isMultiple: true, isReducible: true, parser: (e10, r10, a10) => (a10.proxyEntity ?? "") + e10.value }, { code: [92, 160], name: "proxyByte", parser: ra }, { code: 60, name: "isVisible", parser: rn }, { code: 48, name: "lineTypeScale", parser: ra }, { code: 370, name: "lineweight", parser: ra }, { code: 62, name: "colorIndex", parser: ra }, { code: 347, name: "materialObjectHardId", parser: ra }, { code: 6, name: "lineType", parser: ra }, { code: 8, name: "layer", parser: ra }, { code: 410, name: "layoutTabName", parser: ra }, { code: 67, name: "isInPaperSpace", parser: rn }, { code: 100 }, { code: 330, name: "ownerBlockRecordSoftId", parser: ra }, { code: 102, parser: rp }, { code: 102, parser: rp }, { code: 102, parser: rp }, { code: 5, name: "handle", parser: ra }];
      function rI(e10) {
        return [{ code: 3, name: e10, parser: (e11, r10, a10) => (a10._code3text = (a10._code3text ?? "") + e11.value, a10._code3text + (a10._code1text ?? "")), isMultiple: true, isReducible: true }, { code: 1, name: e10, parser: (e11, r10, a10) => (a10._code1text = e11.value, (a10._code3text ?? "") + a10._code1text) }];
      }
      function ry(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var rD = { extrusionDirection: { x: 0, y: 0, z: 1 } };
      var rT = [{ code: 210, name: "extrusionDirection", parser: rt }, { code: 51, name: "endAngle", parser: ra }, { code: 50, name: "startAngle", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, { code: 40, name: "radius", parser: ra }, { code: 10, name: "center", parser: rt }, { code: 39, name: "thickness", parser: ra }, { code: 100 }, ...rg];
      var rS = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          ry(this, "parser", e8(rT, rD));
        }
      };
      ry(rS, "ForEntityName", "ARC");
      var rO = ((U = {})[U.BeforeText = 0] = "BeforeText", U[U.AboveText = 1] = "AboveText", U[U.None = 2] = "None", U);
      var rA = [{ name: "DIMPOST", code: 3 }, { name: "DIMAPOST", code: 4, defaultValue: "" }, { name: "DIMBLK_OBSOLETE", code: 5 }, { name: "DIMBLK1_OBSOLETE", code: 6 }, { name: "DIMBLK2_OBSOLETE", code: 7 }, { name: "DIMSCALE", code: 40, defaultValue: 1 }, { name: "DIMASZ", code: 41, defaultValue: 0.25 }, { name: "DIMEXO", code: 42, defaultValue: 0.625, defaultValueImperial: 0.0625 }, { name: "DIMDLI", code: 43, defaultValue: 3.75, defaultValueImperial: 0.38 }, { name: "DIMEXE", code: 44, defaultValue: 2.25, defaultValueImperial: 0.28 }, { name: "DIMRND", code: 45, defaultValue: 0 }, { name: "DIMDLE", code: 46, defaultValue: 0 }, { name: "DIMTP", code: 47, defaultValue: 0 }, { name: "DIMTM", code: 48, defaultValue: 0 }, { name: "DIMFXL", code: 49, defaultValue: 1 }, { name: "DIMJOGANG", code: 50, defaultValue: 45 }, { name: "DIMTFILL", code: 69, defaultValue: 0 }, { name: "DIMTFILLCLR", code: 70, defaultValue: 0 }, { name: "DIMTOL", code: 71, defaultValue: 0, defaultValueImperial: 1 }, { name: "DIMLIM", code: 72, defaultValue: 0 }, { name: "DIMTIH", code: 73, defaultValue: 0, defaultValueImperial: 1 }, { name: "DIMTOH", code: 74, defaultValue: 0, defaultValueImperial: 1 }, { name: "DIMSE1", code: 75, defaultValue: 0 }, { name: "DIMSE2", code: 76, defaultValue: 0 }, { name: "DIMTAD", code: 77, defaultValue: eN.Above, defaultValueImperial: eN.Center }, { name: "DIMZIN", code: 78, defaultValue: eM.Trailing, defaultValueImperial: eM.Feet }, { name: "DIMAZIN", code: 79, defaultValue: e_.None }, { name: "DIMARCSYM", code: 90, defaultValue: 0 }, { name: "DIMTXT", code: 140, defaultValue: 2.5, defaultValueImperial: 0.28 }, { name: "DIMCEN", code: 141, defaultValue: 2.5, defaultValueImperial: 0.09 }, { name: "DIMTSZ", code: 142, defaultValue: 0 }, { name: "DIMALTF", code: 143, defaultValue: 25.4 }, { name: "DIMLFAC", code: 144, defaultValue: 1 }, { name: "DIMTVP", code: 145, defaultValue: 0 }, { name: "DIMTFAC", code: 146, defaultValue: 1 }, { name: "DIMGAP", code: 147, defaultValue: 0.625, defaultValueImperial: 0.09 }, { name: "DIMALTRND", code: 148, defaultValue: 0 }, { name: "DIMALT", code: 170, defaultValue: 0 }, { name: "DIMALTD", code: 171, defaultValue: 3, defaultValueImperial: 2 }, { name: "DIMTOFL", code: 172, defaultValue: 1, defaultValueImperial: 0 }, { name: "DIMSAH", code: 173, defaultValue: 0 }, { name: "DIMTIX", code: 174, defaultValue: 0 }, { name: "DIMSOXD", code: 175, defaultValue: 0 }, { name: "DIMCLRD", code: 176, defaultValue: 0 }, { name: "DIMCLRE", code: 177, defaultValue: 0 }, { name: "DIMCLRT", code: 178, defaultValue: 0 }, { name: "DIMADEC", code: 179, defaultValue: 0 }, { name: "DIMUNIT", code: 270 }, { name: "DIMDEC", code: 271, defaultValue: 2, defaultValueImperial: 4 }, { name: "DIMTDEC", code: 272, defaultValue: 2, defaultValueImperial: 4 }, { name: "DIMALTU", code: 273, defaultValue: 2 }, { name: "DIMALTTD", code: 274, defaultValue: 3, defaultValueImperial: 2 }, { name: "DIMAUNIT", code: 275, defaultValue: 0 }, { name: "DIMFRAC", code: 276, defaultValue: 0 }, { name: "DIMLUNIT", code: 277, defaultValue: 2 }, { name: "DIMDSEP", code: 278, defaultValue: 44, defaultValueImperial: 46 }, { name: "DIMTMOVE", code: 279, defaultValue: 0 }, { name: "DIMJUST", code: 280, defaultValue: eF.Center }, { name: "DIMSD1", code: 281, defaultValue: 0 }, { name: "DIMSD2", code: 282, defaultValue: 0 }, { name: "DIMTOLJ", code: 283, defaultValue: ek.Center }, { name: "DIMTZIN", code: 284, defaultValue: eM.Trailing, defaultValueImperial: eM.Feet }, { name: "DIMALTZ", code: 285, defaultValue: eM.Trailing }, { name: "DIMALTTZ", code: 286, defaultValue: eM.Trailing }, { name: "DIMFIT", code: 287 }, { name: "DIMUPT", code: 288, defaultValue: 0 }, { name: "DIMATFIT", code: 289, defaultValue: 3 }, { name: "DIMFXLON", code: 290, defaultValue: 0 }, { name: "DIMTXTDIRECTION", code: 294, defaultValue: 0 }, { name: "DIMTXSTY", code: 340, defaultValue: "Standard" }, { name: "DIMLDRBLK", code: 341, defaultValue: "" }, { name: "DIMBLK", code: 342, defaultValue: "" }, { name: "DIMBLK1", code: 343, defaultValue: "" }, { name: "DIMBLK2", code: 344, defaultValue: "" }, { name: "DIMLTYPE", code: 345, defaultValue: "" }, { name: "DIMLTEX1", code: 346, defaultValue: "" }, { name: "DIMLTEX2", code: 347, defaultValue: "" }, { name: "DIMLWD", code: 371, defaultValue: -2 }, { name: "DIMLWE", code: 372, defaultValue: -2 }];
      var rC = [{ code: 3, name: "styleName", parser: ra }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 51, name: "ocsRotation", parser: ra }, { code: 53, name: "textRotation", parser: ra }, { code: 1, name: "text", parser: ra }, { code: 42, name: "measurement", parser: ra }, { code: 72, name: "textLineSpacingStyle", parser: ra }, { code: 71, name: "attachmentPoint", parser: ra }, { code: 70, name: "dimensionType", parser: ra }, { code: 11, name: "textPoint", parser: rt }, { code: 10, name: "definitionPoint", parser: rt }, { code: 2, name: "name", parser: ra }, { code: 280, name: "version", parser: ra }, { code: 100 }];
      var rL = [{ code: 100 }, { code: 52, name: "obliqueAngle", parser: ra }, { code: 50, name: "rotationAngle", parser: ra }, { code: 14, name: "subDefinitionPoint2", parser: rt }, { code: 13, name: "subDefinitionPoint1", parser: rt }, { code: 12, name: "insertionPoint", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }];
      var rN = [{ code: 16, name: "arcPoint", parser: rt }, { code: 15, name: "centerPoint", parser: rt }, { code: 14, name: "subDefinitionPoint2", parser: rt }, { code: 13, name: "subDefinitionPoint1", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }];
      var rP = [{ code: 14, name: "subDefinitionPoint2", parser: rt }, { code: 13, name: "subDefinitionPoint1", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }];
      var rv = [{ code: 40, name: "leaderLength", parser: ra }, { code: 15, name: "subDefinitionPoint", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }];
      var rM = [{ code: 100, parser(e10, r10, a10) {
        let t10 = (function(e11) {
          switch (e11) {
            case "AcDbAlignedDimension":
              return e8(rL);
            case "AcDb3PointAngularDimension":
            case "AcDb2LineAngularDimension":
              return e8(rN);
            case "AcDbOrdinateDimension":
              return e8(rP);
            case "AcDbRadialDimension":
            case "AcDbDiametricDimension":
              return e8(rv);
          }
          return null;
        })(e10.value);
        if (!t10) return e6;
        t10(e10, r10, a10);
      }, pushContext: true }, ...rA.map((e10) => ({ ...e10, parser: ra })), ...rC, ...rg];
      var r_ = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return e8(rM)(r10, e10, a10), a10;
        }
      };
      (G = "ForEntityName") in r_ ? Object.defineProperty(r_, G, { value: "DIMENSION", enumerable: true, configurable: true, writable: true }) : r_[G] = "DIMENSION";
      var rF = [{ code: 73 }, { code: 17, name: "leaderEnd", parser: rt }, { code: 16, name: "leaderStart", parser: rt }, { code: 71, name: "hasLeader", parser: rn }, { code: 41, name: "endAngle", parser: ra }, { code: 40, name: "startAngle", parser: ra }, { code: 70, name: "isPartial", parser: rn }, { code: 15, name: "centerPoint", parser: rt }, { code: 14, name: "xline2Point", parser: rt }, { code: 13, name: "xline1Point", parser: rt }, { code: 100, name: "subclassMarker", parser: ra, pushContext: true }, ...rA.map((e10) => ({ ...e10, parser: ra })), ...rC, ...rg];
      var rk = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return e8(rF)(r10, e10, a10), a10;
        }
      };
      (H = "ForEntityName") in rk ? Object.defineProperty(rk, H, { value: "ARC_DIMENSION", enumerable: true, configurable: true, writable: true }) : rk[H] = "ARC_DIMENSION";
      var rw = ((j = {})[j.NONE = 0] = "NONE", j[j.INVISIBLE = 1] = "INVISIBLE", j[j.CONSTANT = 2] = "CONSTANT", j[j.VERIFICATION_REQUIRED = 4] = "VERIFICATION_REQUIRED", j[j.PRESET = 8] = "PRESET", j);
      var rR = ((W = {})[W.MULTILINE = 2] = "MULTILINE", W[W.CONSTANT_MULTILINE = 4] = "CONSTANT_MULTILINE", W);
      var rV = ((Y = {})[Y.NONE = 0] = "NONE", Y[Y.MIRRORED_X = 2] = "MIRRORED_X", Y[Y.MIRRORED_Y = 4] = "MIRRORED_Y", Y);
      var rB = ((X = {})[X.LEFT = 0] = "LEFT", X[X.CENTER = 1] = "CENTER", X[X.RIGHT = 2] = "RIGHT", X[X.ALIGNED = 3] = "ALIGNED", X[X.MIDDLE = 4] = "MIDDLE", X[X.FIT = 5] = "FIT", X);
      var rU = ((z = {})[z.BASELINE = 0] = "BASELINE", z[z.BOTTOM = 1] = "BOTTOM", z[z.MIDDLE = 2] = "MIDDLE", z[z.TOP = 3] = "TOP", z);
      function rG(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var rH = { thickness: 0, rotation: 0, xScale: 1, obliqueAngle: 0, styleName: "STANDARD", generationFlag: 0, halign: rB.LEFT, valign: rU.BASELINE, extrusionDirection: { x: 0, y: 0, z: 1 } };
      var rj = [{ code: 73, name: "valign", parser: ra }, { code: 100 }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 11, name: "endPoint", parser: rt }, { code: 72, name: "valign", parser: ra }, { code: 72, name: "halign", parser: ra }, { code: 71, name: "generationFlag", parser: ra }, { code: 7, name: "styleName", parser: ra }, { code: 51, name: "obliqueAngle", parser: ra }, { code: 41, name: "xScale", parser: ra }, { code: 50, name: "rotation", parser: ra }, { code: 1, name: "text", parser: ra }, { code: 40, name: "textHeight", parser: ra }, { code: 10, name: "startPoint", parser: rt }, { code: 39, name: "thickness", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var rW = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          rG(this, "parser", e8(rj, rH));
        }
      };
      function rY(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      rG(rW, "ForEntityName", "TEXT");
      var rX = { ...rH };
      var rz = [{ code: 2 }, { code: 40, name: "annotationScale", parser: ra }, { code: 10, name: "alignmentPoint", parser: rt }, { code: 340, name: "secondaryAttributesHardIds", isMultiple: true, parser: ra }, { code: 70, name: "numberOfSecondaryAttributes", parser: ra }, { code: 70, name: "isReallyLocked", parser: rn }, { code: 70, name: "mtextFlag", parser: ra }, { code: 280, name: "isDuplicatedRecord", parser: rn }, { code: 100 }, { code: 280, name: "isLocked", parser: rn }, { code: 74, name: "valign", parser: ra }, { code: 73 }, { code: 70, name: "attributeFlag", parser: ra }, { code: 2, name: "tag", parser: ra }, { code: 3, name: "prompt", parser: ra }, { code: 280 }, { code: 100, name: "subclassMarker", parser: ra }, ...rj.slice(2)];
      var rK = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          rY(this, "parser", e8(rz, rX));
        }
      };
      function rZ(e10, r10) {
        let a10 = {};
        for (let t10 of e10) {
          let e11 = r10(t10);
          null != e11 && (a10[e11] ?? (a10[e11] = []), a10[e11].push(t10));
        }
        return a10;
      }
      function* r$(e10, r10 = 1 / 0, a10 = 1) {
        for (let t10 = e10; t10 !== r10; t10 += a10) yield t10;
      }
      function rJ(e10) {
        return { x: e10.x ?? 0, y: e10.y ?? 0, z: e10.z ?? 0 };
      }
      function rq(e10) {
        e10.rewind();
        let r10 = e10.next();
        if (101 !== r10.code) throw Error("Bad call for skipEmbeddedObject()");
        do
          r10 = e10.next();
        while (0 !== r10.code);
        e10.rewind();
      }
      function rQ(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      rY(rK, "ForEntityName", "ATTDEF");
      var r0 = { textStyle: "STANDARD", extrusionDirection: { x: 0, y: 0, z: 1 }, rotation: 0 };
      var r1 = [{ code: 46, name: "annotationHeight", parser: ra }, { code: 101, parser(e10, r10) {
        rq(r10);
      } }, { code: 50, name: "columnHeight", parser: ra }, { code: 49, name: "columnGutter", parser: ra }, { code: 48, name: "columnWidth", parser: ra }, { code: 79, name: "columnAutoHeight", parser: ra }, { code: 78, name: "columnFlowReversed", parser: ra }, { code: 76, name: "columnCount", parser: ra }, { code: 75, name: "columnType", parser: ra }, { code: 441, name: "backgroundFillTransparency", parser: ra }, { code: 63, name: "backgroundFillColor", parser: ra }, { code: 45, name: "fillBoxScale", parser: ra }, { code: [...r$(430, 440)], name: "backgroundColor", parser: ra }, { code: [...r$(420, 430)], name: "backgroundColor", parser: ra }, { code: 90, name: "backgroundFill", parser: ra }, { code: 44, name: "lineSpacing", parser: ra }, { code: 73, name: "lineSpacingStyle", parser: ra }, { code: 50, name: "rotation", parser: ra }, { code: 43 }, { code: 42 }, { code: 11, name: "direction", parser: rt }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 7, name: "styleName", parser: ra }, ...rI("text"), { code: 72, name: "drawingDirection", parser: ra }, { code: 71, name: "attachmentPoint", parser: ra }, { code: 41, name: "width", parser: ra }, { code: 40, name: "height", parser: ra }, { code: 10, name: "insertionPoint", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var r2 = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          rQ(this, "parser", e8(r1, r0));
        }
      };
      function r4(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      rQ(r2, "ForEntityName", "MTEXT");
      var r3 = { thickness: 0, rotation: 0, scale: 1, obliqueAngle: 0, textStyle: "STANDARD", textGenerationFlag: 0, horizontalJustification: 0, verticalJustification: 0, extrusionDirection: { x: 0, y: 0, z: 1 } };
      var r7 = [...r1.slice(r1.findIndex(({ name: e10 }) => "columnType" === e10), r1.findIndex(({ name: e10 }) => "subclassMarker" === e10) + 1), { code: 100 }, { code: 0, parser(e10) {
        if (!e9(e10, 0, "MTEXT")) return e6;
      } }, { code: 2, name: "definitionTag", parser: ra }, { code: 40, name: "annotationScale", parser: ra }, { code: 10, name: "alignmentPoint", parser: rt }, { code: 340, name: "secondaryAttributesHardId", parser: ra }, { code: 70, name: "numberOfSecondaryAttributes", parser: ra }, { code: 70, name: "isReallyLocked", parser: rn }, { code: 70, name: "mtextFlag", parser: ra }, { code: 280, name: "isDuplicatedEntriesKeep", parser: rn }, { code: 100 }, { code: 280, name: "lockPositionFlag", parser: rn }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 11, name: "alignmentPoint", parser: rt }, { code: 74, name: "verticalJustification", parser: ra }, { code: 72, name: "horizontalJustification", parser: ra }, { code: 71, name: "textGenerationFlag", parser: ra }, { code: 7, name: "textStyle", parser: ra }, { code: 51, name: "obliqueAngle", parser: ra }, { code: 41, name: "scale", parser: ra }, { code: 50, name: "rotation", parser: ra }, { code: 73 }, { code: 70, name: "attributeFlag", parser: ra }, { code: 2, name: "tag", parser: ra }, { code: 280 }, { code: 100, name: "subclassMarker", parser: ra }, { code: 1, name: "text", parser: ra }, { code: 40, name: "textHeight", parser: ra }, { code: 10, name: "startPoint", parser: rt }, { code: 39, name: "thickness", parser: ra }, { code: 100 }, ...rg];
      var r9 = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          r4(this, "parser", e8(r7, r3));
        }
      };
      function r5(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      r4(r9, "ForEntityName", "ATTRIB");
      var r6 = [...rI("data"), { code: 70, name: "version", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var r8 = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          r5(this, "parser", e8(r6));
        }
      };
      function ae(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      r5(r8, "ForEntityName", "BODY");
      var ar = { thickness: 0, extrusionDirection: { x: 0, y: 0, z: 1 } };
      var aa = [{ code: 210, name: "extrusionDirection", parser: rt }, { code: 40, name: "radius", parser: ra }, { code: 10, name: "center", parser: rt }, { code: 39, name: "thickness", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var at = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          ae(this, "parser", e8(aa, ar));
        }
      };
      function an(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      ae(at, "ForEntityName", "CIRCLE");
      var ao = { extrusionDirection: { x: 0, y: 0, z: 1 } };
      var as = [{ code: 42, name: "endAngle", parser: ra }, { code: 41, name: "startAngle", parser: ra }, { code: 40, name: "axisRatio", parser: ra }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 11, name: "majorAxisEndPoint", parser: rt }, { code: 10, name: "center", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var ai = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          an(this, "parser", e8(as, ao));
        }
      };
      function ac(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      an(ai, "ForEntityName", "ELLIPSE");
      var ad = [{ code: 13, name: "vertices.3", parser: rt }, { code: 12, name: "vertices.2", parser: rt }, { code: 11, name: "vertices.1", parser: rt }, { code: 10, name: "vertices.0", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var al = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          ac(this, "parser", e8(ad));
        }
      };
      ac(al, "ForEntityName", "3DFACE");
      var ap = ((K = {})[K.First = 1] = "First", K[K.Second = 2] = "Second", K[K.Third = 4] = "Third", K[K.Fourth = 8] = "Fourth", K);
      var au = [{ code: 330, name: "sourceBoundaryObjects", parser: ra, isMultiple: true }, { code: 97, name: "numberOfSourceBoundaryObjects", parser: ra }];
      var am = [{ code: 11, name: "end", parser: rt }, { code: 10, name: "start", parser: rt }];
      var af = [{ code: 73, name: "isCCW", parser: rn }, { code: 51, name: "endAngle", parser: ra }, { code: 50, name: "startAngle", parser: ra }, { code: 40, name: "radius", parser: ra }, { code: 10, name: "center", parser: rt }];
      var ah = [{ code: 73, name: "isCCW", parser: rn }, { code: 51, name: "endAngle", parser: ra }, { code: 50, name: "startAngle", parser: ra }, { code: 40, name: "lengthOfMinorAxis", parser: ra }, { code: 11, name: "end", parser: rt }, { code: 10, name: "center", parser: rt }];
      var aE = [{ code: 13, name: "endTangent", parser: rt }, { code: 12, name: "startTangent", parser: rt }, { code: 11, name: "fitDatum", isMultiple: true, parser: rt }, { code: 97, name: "numberOfFitData", parser: ra }, { code: 10, name: "controlPoints", isMultiple: true, parser(e10, r10) {
        let a10 = { ...e5(r10), weight: 1 };
        return 42 === (e10 = r10.next()).code ? a10.weight = e10.value : r10.rewind(), a10;
      } }, { code: 40, name: "knots", isMultiple: true, parser: ra }, { code: 96, name: "numberOfControlPoints", parser: ra }, { code: 95, name: "numberOfKnots", parser: ra }, { code: 74, name: "isPeriodic", parser: rn }, { code: 73, name: "splineFlag", parser: ra }, { code: 94, name: "degree", parser: ra }];
      var ab = { [eK.Line]: am, [eK.Circular]: af, [eK.Elliptic]: ah, [eK.Spline]: aE };
      var ax = [...au, { code: 72, name: "edges", parser(e10, r10) {
        let a10 = { type: e10.value }, t10 = e8(ab[a10.type]);
        if (!t10) throw Error(`Invalid edge type ${a10.type}`);
        return t10(e10 = r10.next(), r10, a10), a10;
      }, isMultiple: true }, { code: 93, name: "numberOfEdges", parser: ra }];
      var ag = [...au, { code: 10, name: "vertices", parser(e10, r10) {
        let a10 = { ...e5(r10), bulge: 0 };
        return 42 === (e10 = r10.next()).code ? a10.bulge = e10.value : r10.rewind(), a10;
      }, isMultiple: true }, { code: 93, name: "numberOfVertices", parser: ra }, { code: 73, name: "isClosed", parser: rn }, { code: 72, name: "hasBulge", parser: rn }];
      function aI(e10, r10) {
        let a10 = { boundaryPathTypeFlag: e10.value }, t10 = a10.boundaryPathTypeFlag & ez.Polyline;
        return (e10 = r10.next(), t10) ? e8(ag)(e10, r10, a10) : e8(ax)(e10, r10, a10), a10;
      }
      var ay = [{ code: 49, name: "dashLengths", parser: ra, isMultiple: true }, { code: 79, name: "numberOfDashLengths", parser: ra }, { code: 45, name: "offset", parser: aD }, { code: 43, name: "base", parser: aD }, { code: 53, name: "angle", parser: ra }];
      function aD(e10, r10) {
        let a10 = e10.code + 1, t10 = { x: e10.value, y: 1 };
        return (e10 = r10.next()).code === a10 ? t10.y = e10.value : r10.rewind(), t10;
      }
      function aT(e10, r10) {
        let a10 = {};
        return e8(ay)(e10, r10, a10), a10;
      }
      function aS(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var aO = { extrusionDirection: { x: 0, y: 0, z: 1 }, gradientRotation: 0, colorTint: 0 };
      var aA = [{ code: 470 }, { code: 463 }, { code: 462, name: "colorTint", parser: ra }, { code: 461, name: "gradientDefinition", parser: ra }, { code: 460, name: "gradientRotation", parser: ra }, { code: 453, name: "numberOfColors", parser: ra }, { code: 452, name: "gradientColorFlag", parser: ra }, { code: 451 }, { code: 450, name: "gradientFlag", parser: ra }, { code: 10, name: "seedPoints", parser: rt, isMultiple: true }, { code: 99 }, { code: 11, name: "offsetVector", parser: rt }, { code: 98, name: "numberOfSeedPoints", parser: ra }, { code: 47, name: "pixelSize", parser: ra }, { code: 53, name: "definitionLines", parser: aT, isMultiple: true }, { code: 78, name: "numberOfDefinitionLines", parser: ra }, { code: 77, name: "isDouble", parser: rn }, { code: 73, name: "isAnnotated", parser: rn }, { code: 41, name: "patternScale", parser: ra }, { code: 52, name: "patternAngle", parser: ra }, { code: 76, name: "patternType", parser: ra }, { code: 75, name: "hatchStyle", parser: ra }, { code: 92, name: "boundaryPaths", parser: aI, isMultiple: true }, { code: 91, name: "numberOfBoundaryPaths", parser: ra }, { code: 71, name: "associativity", parser: ra }, { code: 63, name: "patternFillColor", parser: ra }, { code: 70, name: "solidFill", parser: ra }, { code: 2, name: "patternName", parser: ra }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 10, name: "elevationPoint", parser: rt }, { code: 100, name: "subclassMarker", parser: ra, pushContext: true }, ...rg];
      var aC = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          aS(this, "parser", e8(aA, aO));
        }
      };
      function aL(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      aS(aC, "ForEntityName", "HATCH");
      var aN = { brightness: 50, contrast: 50, fade: 0, clippingBoundaryPath: [] };
      var aP = [{ code: 290, name: "clipMode", parser: ra }, { code: 14, name: "clippingBoundaryPath", isMultiple: true, parser: rt }, { code: 91, name: "countBoundaryPoints", parser: ra }, { code: 71, name: "clippingBoundaryType", parser: ra }, { code: 360, name: "imageDefReactorHandle", parser: ra }, { code: 283, name: "fade", parser: ra }, { code: 282, name: "contrast", parser: ra }, { code: 281, name: "brightness", parser: ra }, { code: 280, name: "isClipped", parser: rn }, { code: 70, name: "flags", parser: ra }, { code: 340, name: "imageDefHandle", parser: ra }, { code: 13, name: "imageSize", parser: rt }, { code: 12, name: "vPixel", parser: rt }, { code: 11, name: "uPixel", parser: rt }, { code: 10, name: "position", parser: rt }, { code: 90, name: "version", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var av = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          aL(this, "parser", e8(aP, aN));
        }
      };
      aL(av, "ForEntityName", "IMAGE");
      var aM = ((Z = {})[Z.ShowImage = 1] = "ShowImage", Z[Z.ShowImageWhenNotAlignedWithScreen = 2] = "ShowImageWhenNotAlignedWithScreen", Z[Z.UseClippingBoundary = 4] = "UseClippingBoundary", Z[Z.TransparencyIsOn = 8] = "TransparencyIsOn", Z);
      var a_ = (($ = {})[$.Rectangular = 1] = "Rectangular", $[$.Polygonal = 2] = "Polygonal", $);
      var aF = ((J = {})[J.Outside = 0] = "Outside", J[J.Inside = 1] = "Inside", J);
      function ak(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var aw = { xScale: 1, yScale: 1, zScale: 1, rotation: 0, columnCount: 0, rowCount: 0, columnSpacing: 0, rowSpacing: 0, extrusionDirection: { x: 0, y: 0, z: 1 } };
      var aR = [{ code: 210, name: "extrusionDirection", parser: rt }, { code: 45, name: "rowSpacing", parser: ra }, { code: 44, name: "columnSpacing", parser: ra }, { code: 71, name: "rowCount", parser: ra }, { code: 70, name: "columnCount", parser: ra }, { code: 50, name: "rotation", parser: ra }, { code: 43, name: "zScale", parser: ra }, { code: 42, name: "yScale", parser: ra }, { code: 41, name: "xScale", parser: ra }, { code: 10, name: "insertionPoint", parser: rt }, { code: 2, name: "name", parser: ra }, { code: 66, name: "isVariableAttributes", parser: rn }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var aV = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          ak(this, "parser", e8(aR, aw));
        }
      };
      function aB(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      ak(aV, "ForEntityName", "INSERT");
      var aU = { isArrowheadEnabled: true };
      var aG = [{ code: 213, name: "offsetFromAnnotation", parser: rt }, { code: 212, name: "offsetFromBlock", parser: rt }, { code: 211, name: "horizontalDirection", parser: rt }, { code: 210, name: "normal", parser: rt }, { code: 340, name: "associatedAnnotation", parser: ra }, { code: 77, name: "byBlockColor", parser: ra }, { code: 10, name: "vertices", parser: rt, isMultiple: true }, { code: 76, name: "numberOfVertices", parser: ra }, { code: 41, name: "textWidth", parser: ra }, { code: 40, name: "textHeight", parser: ra }, { code: 75, name: "isHooklineExists", parser: rn }, { code: 74, name: "isHooklineSameDirection", parser: rn }, { code: 73, name: "leaderCreationFlag", parser: ra }, { code: 72, name: "isSpline", parser: rn }, { code: 71, name: "isArrowheadEnabled", parser: rn }, { code: 3, name: "styleName", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var aH = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          aB(this, "parser", e8(aG, aU));
        }
      };
      aB(aH, "ForEntityName", "LEADER");
      var aj = ((q = {})[q.TextAnnotation = 0] = "TextAnnotation", q[q.ToleranceAnnotation = 1] = "ToleranceAnnotation", q[q.BlockReferenceAnnotation = 2] = "BlockReferenceAnnotation", q[q.NoAnnotation = 3] = "NoAnnotation", q);
      function aW(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var aY = { thickness: 0, extrusionDirection: { x: 0, y: 0, z: 1 } };
      var aX = [{ code: 210, name: "extrusionDirection", parser: rt }, { code: 11, name: "endPoint", parser: rt }, { code: 10, name: "startPoint", parser: rt }, { code: 39, name: "thickness", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var az = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          aW(this, "parser", e8(aX, aY));
        }
      };
      function aK(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      aW(az, "ForEntityName", "LINE");
      var aZ = [{ code: 280, name: "shadowMapSoftness", parser: ra }, { code: 91, name: "shadowMapSize", parser: ra }, { code: 73, name: "shadowType", parser: ra }, { code: 293, name: "isShadowCast", parser: rn }, { code: 51, name: "falloffAngle", parser: ra }, { code: 50, name: "hotspotAngle", parser: ra }, { code: 42, name: "limitEnd", parser: ra }, { code: 41, name: "limitStart", parser: ra }, { code: 292, name: "isAttenuationLimited", parser: rn }, { code: 72, name: "attenuationType", parser: ra }, { code: 11, name: "target", parser: rt }, { code: 10, name: "position", parser: rt }, { code: 40, name: "intensity", parser: ra }, { code: 291, name: "isPlotGlyph", parser: rn }, { code: 290, name: "isOn", parser: rn }, { code: 421, name: "lightColorInstance", parser: ra }, { code: 63, name: "lightColorIndex", parser: ra }, { code: 70, name: "lightType", parser: ra }, { code: 1, name: "name", parser: ra }, { code: 90, name: "version", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var a$ = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          aK(this, "parser", e8(aZ));
        }
      };
      aK(a$, "ForEntityName", "LIGHT");
      var aJ = ((Q = {})[Q.Distant = 1] = "Distant", Q[Q.Point = 2] = "Point", Q[Q.Spot = 3] = "Spot", Q);
      var aq = ((ee = {})[ee.None = 0] = "None", ee[ee.InverseLinear = 1] = "InverseLinear", ee[ee.InverseSquare = 2] = "InverseSquare", ee);
      var aQ = { flag: 0, elevation: 0, thickness: 0, extrusionDirection: { x: 0, y: 0, z: 1 }, vertices: [] };
      var a0 = { bulge: 0 };
      var a1 = [{ code: 42, name: "bulge", parser: ra }, { code: 41, name: "endWidth", parser: ra }, { code: 40, name: "startWidth", parser: ra }, { code: 91, name: "id", parser: ra }, { code: 20, name: "y", parser: ra }, { code: 10, name: "x", parser: ra }];
      var a2 = [{ code: 210, name: "extrusionDirection", parser: rt }, { code: 10, name: "vertices", isMultiple: true, parser(e10, r10) {
        let a10 = {};
        return e8(a1, a0)(e10, r10, a10), a10;
      } }, { code: 39, name: "thickness", parser: ra }, { code: 38, name: "elevation", parser: ra }, { code: 43, name: "constantWidth", parser: ra }, { code: 70, name: "flag", parser: ra }, { code: 90, name: "numberOfVertices", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var a4 = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return e8(a2, aQ)(r10, e10, a10), a10;
        }
      };
      (er = "ForEntityName") in a4 ? Object.defineProperty(a4, er, { value: "LWPOLYLINE", enumerable: true, configurable: true, writable: true }) : a4[er] = "LWPOLYLINE";
      var a3 = ((ea = {})[ea.IS_CLOSED = 1] = "IS_CLOSED", ea[ea.PLINE_GEN = 128] = "PLINE_GEN", ea);
      function a7(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var a9 = [{ code: 90, name: "overridenSubEntityCount", parser: ra }, { code: 140, name: "edgeCreaseWeights", parser: ra, isMultiple: true }, { code: 95, name: "edgeCreaseCount", parser: ra }, { code: 94, parser(e10, r10, a10) {
        a10.edgeCount = e10.value, a10.edgeIndices = [];
        for (let t10 = 0; t10 < a10.edgeCount; ++t10) {
          let t11 = [];
          e10 = r10.next(), t11[0] = e10.value, e10 = r10.next(), t11[1] = e10.value, a10.edgeIndices.push(t11);
        }
      } }, { code: 93, parser(e10, r10, a10) {
        a10.totalFaceIndices = e10.value, a10.faceIndices = [];
        let t10 = [];
        for (let n11 = 0; n11 < a10.totalFaceIndices && !e9(e10, 0); ++n11) e10 = r10.next(), t10.push(e10.value);
        let n10 = 0;
        for (; n10 < t10.length; ) {
          let e11 = t10[n10++], r11 = [];
          for (let a11 = 0; a11 < e11; ++a11) r11.push(t10[n10++]);
          a10.faceIndices.push(r11);
        }
      } }, { code: 10, name: "vertices", parser: rt, isMultiple: true }, { code: 92, name: "verticesCount", parser: ra }, { code: 91, name: "subdivisionLevel", parser: ra }, { code: 40, name: "blendCrease", parser: ra }, { code: 72, name: "isBlendCreased", parser: rn }, { code: 71, name: "version", parser: ra }, { code: 100, name: "subclassMarker", parser: ro, pushContext: true }, ...rg];
      var a5 = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          a7(this, "parser", e8(a9));
        }
      };
      function a6(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      a7(a5, "ForEntityName", "MESH");
      var a8 = [{ code: 42, name: "fillParameters", parser: ra, isMultiple: true }, { code: 75, name: "fillCount", parser: ra }, { code: 41, name: "parameters", parser: ra, isMultiple: true }, { code: 74, name: "parameterCount", parser: ra }];
      var te = [{ code: [74, 41, 75, 42], name: "elements", parser(e10, r10) {
        let a10 = e8(a8), t10 = {};
        return a10(e10, r10, t10), t10;
      }, isMultiple: true }, { code: 13, name: "miterDirection", parser: rt }, { code: 12, name: "direction", parser: rt }, { code: 11, name: "position", parser: rt }];
      var tr = [{ code: [11, 12, 13], name: "segments", parser(e10, r10) {
        let a10 = e8(te), t10 = {};
        return a10(e10, r10, t10), t10;
      }, isMultiple: true }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 10, name: "startPosition", parser: rt }, { code: 73, name: "styleCount", parser: ra }, { code: 72, name: "vertexCount", parser: ra }, { code: 71, name: "flags", parser: ra }, { code: 70, name: "justification", parser: ra }, { code: 40, name: "scale", parser: ra }, { code: 340, name: "styleObjectHandle", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra, pushContext: true }, ...rg];
      var ta = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          a6(this, "parser", e8(tr));
        }
      };
      a6(ta, "ForEntityName", "MLINE");
      var tt = ((et = {})[et.Top = 0] = "Top", et[et.Zero = 1] = "Zero", et[et.Bottom = 2] = "Bottom", et);
      var tn = ((en = {})[en.HasVertex = 1] = "HasVertex", en[en.Closed = 2] = "Closed", en[en.SuppressStartCaps = 4] = "SuppressStartCaps", en[en.SuppressEndCaps = 8] = "SuppressEndCaps", en);
      var to = ((eo = {})[eo.LEFT_TO_RIGHT = 1] = "LEFT_TO_RIGHT", eo[eo.TOP_TO_BOTTOM = 3] = "TOP_TO_BOTTOM", eo[eo.BY_STYLE = 5] = "BY_STYLE", eo);
      function ts(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var ti = {};
      var tc = [{ code: 300, parser: function(e10, r10, a10) {
        let t10;
        if ("CONTEXT_DATA{" === e10.value) for (; r10.hasNext(); ) {
          var n10;
          if (301 === (t10 = r10.next()).code) break;
          switch (t10.code) {
            case 10:
              a10.contentBasePosition = td(t10, r10);
              break;
            case 11:
              a10.normal = td(t10, r10);
              break;
            case 12:
              a10.textAnchor = td(t10, r10);
              break;
            case 13:
              a10.textDirection = td(t10, r10);
              break;
            case 14:
              tp(a10).normal = td(t10, r10);
              break;
            case 15:
              tp(a10).position = td(t10, r10);
              break;
            case 16:
              tp(a10).scale = td(t10, r10);
              break;
            case 40:
              a10.contentScale = t10.value;
              break;
            case 41:
            case 44:
              a10.textHeight = t10.value;
              break;
            case 42:
              a10.textRotation = t10.value;
              break;
            case 43:
              a10.textWidth = t10.value;
              break;
            case 45:
              a10.textLineSpacingFactor = t10.value;
              break;
            case 46:
              tp(a10).rotation = t10.value;
              break;
            case 47:
              (n10 = tp(a10)).transformationMatrix ?? (n10.transformationMatrix = []), tp(a10).transformationMatrix?.push(t10.value);
              break;
            case 90:
              a10.textColor = t10.value;
              break;
            case 91:
              a10.textBackgroundColor = t10.value;
              break;
            case 92:
              a10.textBackgroundTransparency = t10.value;
              break;
            case 93:
              tp(a10).color = t10.value;
              break;
            case 110:
              a10.planeOrigin = td(t10, r10);
              break;
            case 111:
              a10.planeXAxisDirection = td(t10, r10);
              break;
            case 112:
              a10.planeYAxisDirection = td(t10, r10);
              break;
            case 140:
              a10.arrowheadSize = t10.value;
              break;
            case 141:
              a10.textBackgroundScaleFactor = t10.value;
              break;
            case 142:
              a10.textColumnWidth = t10.value;
              break;
            case 143:
              a10.textColumnGutterWidth = t10.value;
              break;
            case 144:
              a10.textColumnHeight = t10.value;
              break;
            case 145:
              a10.landingGap = t10.value;
              break;
            case 170:
              a10.textLineSpacingStyle = t10.value;
              break;
            case 171:
              a10.textAttachment = t10.value;
              break;
            case 172:
              a10.textFlowDirection = t10.value;
              break;
            case 173:
              a10.textColumnType = t10.value;
              break;
            case 290:
              a10.hasMText = t10.value;
              break;
            case 291:
              a10.textBackgroundColorOn = t10.value;
              break;
            case 292:
              a10.textFillOn = t10.value;
              break;
            case 293:
              a10.textUseAutoHeight = t10.value;
              break;
            case 294:
              a10.textColumnFlowReversed = t10.value;
              break;
            case 295:
              a10.textUseWordBreak = t10.value;
              break;
            case 296:
              a10.hasBlock = t10.value;
              break;
            case 297:
              a10.planeNormalReversed = t10.value;
              break;
            case 302:
              "LEADER{" === t10.value && (a10.leaderSections ?? (a10.leaderSections = []), a10.leaderSections.push((function(e11, r11) {
                let a11, t11;
                if ("LEADER{" !== e11.value) return { leaderLines: [] };
                let n11 = { leaderLines: [] };
                for (; r11.hasNext(); ) {
                  if (303 === (t11 = r11.next()).code) {
                    tl(n11, a11);
                    break;
                  }
                  switch (t11.code) {
                    case 290:
                      n11.lastLeaderLinePointSet = t11.value;
                      break;
                    case 291:
                      n11.doglegVectorSet = t11.value;
                      break;
                    case 10:
                      n11.lastLeaderLinePoint = td(t11, r11);
                      break;
                    case 11:
                      n11.doglegVector = td(t11, r11);
                      break;
                    case 12:
                      a11 ?? (a11 = {}), a11.start = td(t11, r11);
                      break;
                    case 13:
                      a11 ?? (a11 = {}), a11.end = td(t11, r11), tl(n11, a11), a11 = void 0;
                      break;
                    case 90:
                      n11.leaderBranchIndex = t11.value;
                      break;
                    case 40:
                      n11.doglegLength = t11.value;
                      break;
                    case 304:
                      "LEADER_LINE{" === t11.value && n11.leaderLines.push((function(e12, r12) {
                        let a12, t12;
                        if ("LEADER_LINE{" !== e12.value) return { vertices: [] };
                        let n12 = { vertices: [] };
                        for (; r12.hasNext(); ) {
                          if (305 === (t12 = r12.next()).code) {
                            tl(n12, a12);
                            break;
                          }
                          switch (t12.code) {
                            case 10:
                              n12.vertices.push(td(t12, r12));
                              break;
                            case 11:
                              a12 ?? (a12 = {}), a12.start = td(t12, r12);
                              break;
                            case 12:
                              a12 ?? (a12 = {}), a12.end = td(t12, r12), tl(n12, a12), a12 = void 0;
                              break;
                            case 90:
                              n12.breakPointIndexes ?? (n12.breakPointIndexes = []), n12.breakPointIndexes.push(t12.value), a12 ?? (a12 = {}), a12.index = t12.value;
                              break;
                            case 91:
                              n12.leaderLineIndex = t12.value;
                          }
                        }
                        return n12;
                      })(t11, r11));
                  }
                }
                return n11;
              })(t10, r10)));
              break;
            case 304:
              "LEADER_LINE{" !== t10.value && (a10.textContent = t10.value, a10.contentType ?? (a10.contentType = 2));
              break;
            case 340:
              a10.textStyleId = t10.value;
              break;
            case 341:
              a10.blockContentId = t10.value, tp(a10).blockContentId = t10.value;
          }
        }
      } }, { code: 270, name: "version", parser: ra }, { code: 340, name: "leaderStyleId", parser: ra }, { code: 90, name: "propertyOverrideFlag", parser: ra }, { code: 170, name: "leaderLineType", parser: ra }, { code: 91, name: "leaderLineColor", parser: ra }, { code: 341, name: "leaderLineTypeId", parser: ra }, { code: 171, name: "leaderLineWeight", parser: ra }, { code: 290, name: "landingEnabled", parser: rn }, { code: 291, name: "doglegEnabled", parser: rn }, { code: [40, 41], name: "doglegLength", parser: ra }, { code: 342, name: "arrowheadId", parser: ra }, { code: 42, name: "arrowheadSize", parser: ra }, { code: 172, name: "contentType", parser: ra }, { code: 343, name: "textStyleId", parser: ra }, { code: 173, name: "textLeftAttachmentType", parser: ra }, { code: 95, name: "textRightAttachmentType", parser: ra }, { code: 174, name: "textAngleType", parser: ra }, { code: 175, name: "textAlignmentType", parser: ra }, { code: 92, name: "textColor", parser: ra }, { code: 292, name: "textFrameEnabled", parser: rn }, { code: 344, parser: function(e10, r10, a10) {
        a10.blockContentId = e10.value, tp(a10).blockContentId = e10.value;
      } }, { code: 93, name: "blockContentColor", parser: ra }, { code: 10, name: "blockContentScale", parser: rt }, { code: 43, name: "blockContentRotation", parser: ra }, { code: 176, name: "blockContentConnectionType", parser: ra }, { code: 293, name: "annotativeScaleEnabled", parser: rn }, { code: 94, parser: function(e10, r10, a10) {
        a10.arrowheadOverrides ?? (a10.arrowheadOverrides = []), a10.arrowheadOverrides.push({ index: e10.value });
      }, isMultiple: true }, { code: 345, parser: function(e10, r10, a10) {
        var t10;
        ((t10 = a10).arrowheadOverrides ?? (t10.arrowheadOverrides = []), t10.arrowheadOverrides.length || t10.arrowheadOverrides.push({}), t10.arrowheadOverrides[t10.arrowheadOverrides.length - 1]).handle = e10.value;
      }, isMultiple: true }, { code: 330, parser: function(e10, r10, a10) {
        a10.blockAttributes ?? (a10.blockAttributes = []), a10.blockAttributes.push({ id: e10.value });
      }, isMultiple: true }, { code: 177, parser: function(e10, r10, a10) {
        tu(a10).index = e10.value;
      }, isMultiple: true }, { code: 44, parser: function(e10, r10, a10) {
        tu(a10).width = e10.value;
      }, isMultiple: true }, { code: 302, parser: function(e10, r10, a10) {
        tu(a10).text = e10.value;
      }, isMultiple: true }, { code: 294, name: "textDirectionNegative", parser: rn }, { code: 178, name: "textAlignInIPE", parser: ra }, { code: 179, name: "textAttachmentPoint", parser: ra }, { code: 271, name: "textAttachmentDirection", parser: ra }, { code: 272, name: "bottomTextAttachmentDirection", parser: ra }, { code: 273, name: "topTextAttachmentDirection", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      function td(e10, r10) {
        return rJ(e5(r10));
      }
      function tl(e10, r10) {
        (r10?.start || r10?.end) && (e10.breaks ?? (e10.breaks = []), e10.breaks.push(r10));
      }
      function tp(e10) {
        return e10.blockContent ?? (e10.blockContent = {});
      }
      function tu(e10) {
        return e10.blockAttributes ?? (e10.blockAttributes = []), e10.blockAttributes.length || e10.blockAttributes.push({}), e10.blockAttributes[e10.blockAttributes.length - 1];
      }
      var tm = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          ts(this, "parser", e8(tc, ti));
        }
      };
      function tf(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      ts(tm, "ForEntityName", "MULTILEADER");
      var th = { thickness: 0, extrusionDirection: { x: 0, y: 0, z: 1 }, angle: 0 };
      var tE = [{ code: 50, name: "angle", parser: ra }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 39, name: "thickness", parser: ra }, { code: 10, name: "position", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var tb = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tf(this, "parser", e8(tE, th));
        }
      };
      function tx(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      tf(tb, "ForEntityName", "POINT");
      var tg = { startWidth: 0, endWidth: 0, bulge: 0, tangentDirection: 0 };
      var tI = [{ code: 91, name: "id", parser: ra }, { code: [...r$(71, 75)], name: "faces", isMultiple: true, parser: ra }, { code: 50, name: "tangentDirection", parser: ra }, { code: 70, name: "flag", parser: ra }, { code: 42, name: "bulge", parser: ra }, { code: 41, name: "endWidth", parser: ra }, { code: 40, name: "startWidth", parser: ra }, { code: 30, name: "z", parser: ra }, { code: 20, name: "y", parser: ra }, { code: 10, name: "x", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, { code: 100 }, ...rg];
      var ty = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tx(this, "parser", e8(tI, tg));
        }
      };
      function tD(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      tx(ty, "ForEntityName", "VERTEX");
      var tT = { thickness: 0, flag: 0, startWidth: 0, endWidth: 0, meshMVertexCount: 0, meshNVertexCount: 0, surfaceMDensity: 0, surfaceNDensity: 0, smoothType: 0, extrusionDirection: { x: 0, y: 0, z: 1 }, vertices: [] };
      var tS = [{ code: 0, name: "vertices", isMultiple: true, parser: (e10, r10) => e9(e10, 0, "VERTEX") ? (e10 = r10.next(), new ty().parseEntity(r10, e10)) : e6 }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 75, name: "smoothType", parser: ra }, { code: 74, name: "surfaceNDensity", parser: ra }, { code: 73, name: "surfaceMDensity", parser: ra }, { code: 72, name: "meshNVertexCount", parser: ra }, { code: 71, name: "meshMVertexCount", parser: ra }, { code: 41, name: "endWidth", parser: ra }, { code: 40, name: "startWidth", parser: ra }, { code: 70, name: "flag", parser: ra }, { code: 39, name: "thickness", parser: ra }, { code: 30, name: "elevation", parser: ra }, { code: 20 }, { code: 10 }, { code: 66 }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var tO = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tD(this, "parser", e8(tS, tT));
        }
      };
      tD(tO, "ForEntityName", "POLYLINE");
      var tA = ((es = {})[es.CLOSED_POLYLINE = 1] = "CLOSED_POLYLINE", es[es.CURVE_FIT = 2] = "CURVE_FIT", es[es.SPLINE_FIT = 4] = "SPLINE_FIT", es[es.POLYLINE_3D = 8] = "POLYLINE_3D", es[es.POLYGON_3D = 16] = "POLYGON_3D", es[es.CLOSED_POLYGON = 32] = "CLOSED_POLYGON", es[es.POLYFACE = 64] = "POLYFACE", es[es.CONTINUOUS = 128] = "CONTINUOUS", es);
      var tC = ((ei = {})[ei.NONE = 0] = "NONE", ei[ei.QUADRATIC = 5] = "QUADRATIC", ei[ei.CUBIC = 6] = "CUBIC", ei[ei.BEZIER = 8] = "BEZIER", ei);
      function tL(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var tN = [{ code: 11, name: "direction", parser: rt }, { code: 10, name: "position", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var tP = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tL(this, "parser", e8(tN));
        }
      };
      function tv(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      tL(tP, "ForEntityName", "RAY");
      var tM = [...rI("data"), { code: 70, name: "version", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var t_ = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tv(this, "parser", e8(tM));
        }
      };
      function tF(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      tv(t_, "ForEntityName", "REGION");
      var tk = { vertices: [], backLineVertices: [] };
      var tw = [{ code: 360, name: "geometrySettingHardId", parser: ra }, { code: 12, name: "backLineVertices", isMultiple: true, parser: rt }, { code: 93, name: "numberOfBackLineVertices", parser: ra }, { code: 11, name: "vertices", isMultiple: true, parser: rt }, { code: 92, name: "verticesCount", parser: ra }, { code: [63, 411], name: "indicatorColor", parser: ra }, { code: 70, name: "indicatorTransparency", parser: ra }, { code: 41, name: "bottomHeight", parser: ra }, { code: 40, name: "topHeight", parser: ra }, { code: 10, name: "verticalDirection", parser: rt }, { code: 1, name: "name", parser: ra }, { code: 91, name: "flag", parser: ra }, { code: 90, name: "state", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var tR = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tF(this, "parser", e8(tw, tk));
        }
      };
      function tV(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      tF(tR, "ForEntityName", "SECTION");
      var tB = { thickness: 0, rotation: 0, xScale: 1, obliqueAngle: 0, extrusionDirection: { x: 0, y: 0, z: 1 } };
      var tU = [{ code: 210, name: "extrusionDirection", parser: rt }, { code: 51, name: "obliqueAngle", parser: ra }, { code: 41, name: "xScale", parser: ra }, { code: 50, name: "rotation", parser: ra }, { code: 2, name: "shapeName", parser: ra }, { code: 40, name: "size", parser: ra }, { code: 10, name: "insertionPoint", parser: rt }, { code: 39, name: "thickness", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var tG = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tV(this, "parser", e8(tU, tB));
        }
      };
      function tH(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      tV(tG, "ForEntityName", "SHAPE");
      var tj = { points: [], thickness: 0, extrusionDirection: { x: 0, y: 0, z: 1 } };
      var tW = [{ code: 210, name: "extrusionDirection", parser: rt }, { code: 39, name: "thickness", parser: ra }, { code: [...r$(10, 14)], name: "points", isMultiple: true, parser: rt }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var tY = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tH(this, "parser", e8(tW, tj));
        }
      };
      function tX(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      tH(tY, "ForEntityName", "SOLID");
      var tz = [{ code: 350, name: "historyObjectSoftId", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rI("data"), { code: 70, name: "version", parser: ra }, { code: 100 }, ...rg];
      var tK = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tX(this, "parser", e8(tz));
        }
      };
      function tZ(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      tX(tK, "ForEntityName", "3DSOLID");
      var t$ = { knotTolerance: 1e-6, controlTolerance: 1e-6, fitTolerance: 1e-9, knotValues: [], controlPoints: [], fitPoints: [] };
      var tJ = [{ code: 11, name: "fitPoints", isMultiple: true, parser: rt }, { code: 10, name: "controlPoints", isMultiple: true, parser: rt }, { code: 41, name: "weights", isMultiple: true, parser: ra }, { code: 40, name: "knots", isMultiple: true, parser: ra }, { code: 13, name: "endTangent", parser: rt }, { code: 12, name: "startTangent", parser: rt }, { code: 44, name: "fitTolerance", parser: ra }, { code: 43, name: "controlTolerance", parser: ra }, { code: 42, name: "knotTolerance", parser: ra }, { code: 74, name: "numberOfFitPoints", parser: ra }, { code: 73, name: "numberOfControlPoints", parser: ra }, { code: 72, name: "numberOfKnots", parser: ra }, { code: 71, name: "degree", parser: ra }, { code: 70, name: "flag", parser: ra }, { code: 210, name: "normal", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var tq = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tZ(this, "parser", e8(tJ, t$));
        }
      };
      tZ(tq, "ForEntityName", "SPLINE");
      var tQ = ((ec = {})[ec.NONE = 0] = "NONE", ec[ec.CLOSED = 1] = "CLOSED", ec[ec.PERIODIC = 2] = "PERIODIC", ec[ec.RATIONAL = 4] = "RATIONAL", ec[ec.PLANAR = 8] = "PLANAR", ec[ec.LINEAR = 16] = "LINEAR", ec);
      function t0(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var t1 = [{ code: 280, name: "shadowMapSoftness", parser: ra }, { code: 71, name: "shadowMapSize", parser: ra }, { code: 70, name: "shadowType", parser: ra }, { code: 292, name: "isSummerTime", parser: rn }, { code: 92, name: "time", parser: ra }, { code: 91, name: "julianDay", parser: ra }, { code: 291, name: "hasShadow", parser: rn }, { code: 40, name: "intensity", parser: ra }, { code: 421, name: "lightColorInstance", parser: ra }, { code: 63, name: "lightColorIndex", parser: ra }, { code: 290, name: "isOn", parser: rn }, { code: 90, name: "version", parser: ra }, { code: 100, name: "subclassMarker", parser: ra, pushContext: true }, ...rg.filter((e10) => 100 !== e10.code)];
      var t2 = class {
        parseEntity(e10, r10) {
          let a10 = { layer: "" };
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          t0(this, "parser", e8(t1));
        }
      };
      function t4(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      t0(t2, "ForEntityName", "SUN");
      var t3 = [{ code: 11, name: "xAxisDirection", parser: rt }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 1, name: "text", parser: ra }, { code: 10, name: "position", parser: rt }, { code: 3, name: "styleName", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var t7 = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          t4(this, "parser", e8(t3));
        }
      };
      t4(t7, "ForEntityName", "TOLERANCE");
      var t9 = ((ed = {})[ed.CREATED_BY_CURVE_FIT = 1] = "CREATED_BY_CURVE_FIT", ed[ed.TANGENT_DEFINED = 2] = "TANGENT_DEFINED", ed[ed.NOT_USED = 4] = "NOT_USED", ed[ed.CREATED_BY_SPLINE_FIT = 8] = "CREATED_BY_SPLINE_FIT", ed[ed.SPLINE_CONTROL_POINT = 16] = "SPLINE_CONTROL_POINT", ed[ed.FOR_POLYLINE = 32] = "FOR_POLYLINE", ed[ed.FOR_POLYGON = 64] = "FOR_POLYGON", ed[ed.POLYFACE = 128] = "POLYFACE", ed);
      var t5 = [{ code: [335, 343, 344, 91], name: "softPointers", isMultiple: true, parser: ra }, { code: 361, name: "sunId", parser: ra }, { code: 431, name: "ambientLightColorName", parser: ra }, { code: 421, name: "ambientLightColorInstance", parser: ra }, { code: 63, name: "ambientLightColorIndex", parser: ra }, { code: 142, name: "contrast", parser: ra }, { code: 141, name: "brightness", parser: ra }, { code: 282, name: "defaultLightingType", parser: ra }, { code: 292, name: "isDefaultLighting", parser: rn }, { code: 348, name: "visualStyleId", parser: ra }, { code: 333, name: "shadePlotId", parser: ra }, { code: 332, name: "backgroundId", parser: ra }, { code: 61, name: "majorGridFrequency", parser: ra }, { code: 170, name: "shadePlotMode", parser: ra }, { code: 146, name: "elevation", parser: ra }, { code: 79, name: "orthographicType", parser: ra }, { code: 346, name: "ucsBaseId", parser: ra }, { code: 345, name: "ucsId", parser: ra }, { code: 112, name: "ucsYAxis", parser: rt }, { code: 111, name: "ucsXAxis", parser: rt }, { code: 110, name: "ucsOrigin", parser: rt }, { code: 74, name: "iconFlag", parser: ra }, { code: 71, name: "ucsPerViewport", parser: ra }, { code: 281, name: "renderMode", parser: ra }, { code: 1, name: "sheetName", parser: ra }, { code: 340, name: "clippingBoundaryId", parser: ra }, { code: 90, name: "statusBitFlags", parser: ra }, { code: 331, name: "frozenLayerIds", isMultiple: true, parser: ra }, { code: 72, name: "circleZoomPercent", parser: ra }, { code: 51, name: "viewTwistAngle", parser: ra }, { code: 50, name: "snapAngle", parser: ra }, { code: 45, name: "viewHeight", parser: ra }, { code: 44, name: "backClipZ", parser: ra }, { code: 43, name: "frontClipZ", parser: ra }, { code: 42, name: "perspectiveLensLength", parser: ra }, { code: 17, name: "targetPoint", parser: rt }, { code: 16, name: "viewDirection", parser: rt }, { code: 15, name: "gridSpacing", parser: rt }, { code: 14, name: "snapSpacing", parser: rt }, { code: 13, name: "snapBase", parser: rt }, { code: 12, name: "displayCenter", parser: rt }, { code: 69, name: "viewportId", parser: ra }, { code: 68, name: "status", parser: ra }, { code: 41, name: "height", parser: ra }, { code: 40, name: "width", parser: ra }, { code: 10, name: "viewportCenter", parser: rt }, { code: 100, name: "subclassMarker", parser: ra, pushContext: true }, ...rg];
      var t6 = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return e8(t5)(r10, e10, a10), a10;
        }
      };
      function t8(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      (el = "ForEntityName") in t6 ? Object.defineProperty(t6, el, { value: "VIEWPORT", enumerable: true, configurable: true, writable: true }) : t6[el] = "VIEWPORT";
      var ne = { brightness: 50, constrast: 50, fade: 0 };
      var nr = [{ code: 14, name: "boundary", isMultiple: true, parser: rt }, { code: 91, name: "numberOfVertices", parser: ra }, { code: 71, name: "boundaryType", parser: ra }, { code: 360, name: "imageDefReactorHardId", parser: ra }, { code: 283, name: "fade", parser: ra }, { code: 282, name: "contrast", parser: ra }, { code: 281, name: "brightness", parser: ra }, { code: 280, name: "isClipping", parser: rn }, { code: 70, name: "displayFlag", parser: ra }, { code: 340, name: "imageDefHardId", parser: ra }, { code: 13, name: "imageSize", parser: rt }, { code: 12, name: "vDirection", parser: rt }, { code: 11, name: "uDirection", parser: rt }, { code: 10, name: "position", parser: rt }, { code: 90, name: "classVersion", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var na = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          t8(this, "parser", e8(nr, ne));
        }
      };
      t8(na, "ForEntityName", "WIPEOUT");
      var nt = ((ep = {})[ep.ShowImage = 1] = "ShowImage", ep[ep.ShowImageWhenNotAligned = 2] = "ShowImageWhenNotAligned", ep[ep.UseClippingBoundary = 4] = "UseClippingBoundary", ep[ep.Transparency = 8] = "Transparency", ep);
      function nn(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var no = [{ code: 11, name: "direction", parser: rt }, { code: 10, name: "position", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var ns = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          nn(this, "parser", e8(no));
        }
      };
      nn(ns, "ForEntityName", "XLINE");
      var ni = 0;
      function nc(e10) {
        if (!e10) throw TypeError("entity cannot be undefined or null");
        e10.handle || (e10.handle = ni++);
      }
      var nd = Object.fromEntries([rh, rS, rk, rK, r9, r8, at, r_, ai, al, av, aV, aH, az, a$, a4, a5, ta, r2, tm, tb, tO, tP, t_, tR, tG, tY, tK, tq, t2, rW, t7, aC, ty, t6, na, ns].map((e10) => [e10.ForEntityName, new e10()]));
      function nl(e10, r10) {
        let a10 = [];
        for (; !e9(e10, 0, "EOF"); ) {
          if (0 === e10.code) {
            if ("ENDBLK" === e10.value || "ENDSEC" === e10.value) {
              r10.rewind();
              break;
            }
            let t10 = nd[e10.value];
            if (t10) {
              let n10 = e10.value;
              e10 = r10.next();
              let o2 = t10.parseEntity(r10, e10);
              o2.type = n10, nc(o2), a10.push(o2);
            } else r10.debug && console.warn(`Unsupported ENTITY type: ${e10.value}`);
          }
          e10 = r10.next();
        }
        return a10;
      }
      function np(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var nu = class {
        next() {
          if (!this.hasNext()) return this._eof ? this.debug && console.warn("Cannot call 'next' after EOF group has been read") : this.debug && console.warn("Unexpected end of input: EOF group not read before end of file. Ended on code " + this._data[this._pointer]), { code: 0, value: "EOF" };
          let e10 = parseInt(this._data[this._pointer++], 10), r10 = nm(e10, this._data[this._pointer++], this.debug), a10 = { code: e10, value: r10 };
          return e9(a10, 0, "EOF") && (this._eof = true), this.lastReadGroup = a10, a10;
        }
        peek() {
          if (!this.hasNext()) if (this._eof) throw Error("Cannot call 'next' after EOF group has been read");
          else throw Error("Unexpected end of input: EOF group not read before end of file. Ended on code " + this._data[this._pointer]);
          let e10 = { code: parseInt(this._data[this._pointer]), value: 0 };
          return e10.value = nm(e10.code, this._data[this._pointer + 1], this.debug), e10;
        }
        rewind(e10) {
          e10 = e10 || 1, this._pointer = this._pointer - 2 * e10;
        }
        hasNext() {
          return !this._eof && !(this._pointer > this._data.length - 2);
        }
        isEOF() {
          return this._eof;
        }
        constructor(e10, r10 = false) {
          np(this, "_data", void 0), np(this, "debug", void 0), np(this, "_pointer", void 0), np(this, "_eof", void 0), np(this, "lastReadGroup", void 0), this._data = e10, this.debug = r10, this.lastReadGroup = { code: 0, value: 0 }, this._pointer = 0, this._eof = false;
        }
      };
      function nm(e10, r10, a10 = false) {
        var t10;
        let n10 = (t10 = r10).endsWith("\r") ? t10.slice(0, -1) : t10;
        return e10 <= 9 ? n10 : e10 >= 10 && e10 <= 59 ? parseFloat(r10.trim()) : e10 >= 60 && e10 <= 99 ? parseInt(r10.trim()) : e10 >= 100 && e10 <= 109 ? n10 : e10 >= 110 && e10 <= 149 ? parseFloat(r10.trim()) : e10 >= 160 && e10 <= 179 ? parseInt(r10.trim()) : e10 >= 210 && e10 <= 239 ? parseFloat(r10.trim()) : e10 >= 270 && e10 <= 289 ? parseInt(r10.trim()) : e10 >= 290 && e10 <= 299 ? (function(e11) {
          if ("0" === e11) return false;
          if ("1" === e11) return true;
          throw TypeError("String '" + e11 + "' cannot be cast to Boolean type");
        })(r10.trim()) : e10 >= 300 && e10 <= 369 ? n10 : e10 >= 370 && e10 <= 389 ? parseInt(r10.trim()) : e10 >= 390 && e10 <= 399 ? n10 : e10 >= 400 && e10 <= 409 ? parseInt(r10.trim()) : e10 >= 410 && e10 <= 419 ? n10 : e10 >= 420 && e10 <= 429 ? parseInt(r10.trim()) : e10 >= 430 && e10 <= 439 ? n10 : e10 >= 440 && e10 <= 459 ? parseInt(r10.trim()) : e10 >= 460 && e10 <= 469 ? parseFloat(r10.trim()) : e10 >= 470 && e10 <= 481 || 999 === e10 || e10 >= 1e3 && e10 <= 1009 ? n10 : e10 >= 1010 && e10 <= 1059 ? parseFloat(r10.trim()) : e10 >= 1060 && e10 <= 1071 ? parseInt(r10.trim()) : (a10 && console.warn("WARNING: Group code does not have a defined type: %j", { code: e10, value: r10 }), n10);
      }
      function nf(e10, r10) {
        let a10 = null, t10 = {};
        for (; !e9(e10, 0, "EOF") && !e9(e10, 0, "ENDSEC"); ) 9 === e10.code ? a10 = e10.value : 10 === e10.code ? t10[a10] = e5(r10) : t10[a10] = e10.value, e10 = r10.next();
        return t10;
      }
      var nh = [{ code: 100, name: "subclassMarker", parser: ra }, { code: 330, name: "ownerObjectId", parser: ra }, { code: 102, isMultiple: true, parser(e10, r10) {
        for (; !e9(e10, 0, "EOF") && !e9(e10, 102, "}"); ) e10 = r10.next();
      } }, { code: 5, name: "handle", parser: ra }];
      var nE = [{ code: 70, name: "flag", parser: ra }, { code: 2, name: "appName", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nh];
      var nb = e8(nE);
      var nx = e8([{ code: 310, name: "bmpPreview", parser: ra }, { code: 281, name: "scalability", parser: ra }, { code: 280, name: "explodability", parser: ra }, { code: 70, name: "insertionUnits", parser: ra }, { code: 340, name: "layoutObjects", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nh]);
      var ng = e8([...rA.map((e10) => ({ ...e10, parser: ra })), { code: 70, name: "standardFlag", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, { code: 105, name: "handle", parser: ra }, ...nh.filter((e10) => 5 !== e10.code)]);
      var nI = e8([{ code: 347, name: "materialObjectId", parser: ra }, { code: 390, name: "plotStyleNameObjectId", parser: ra }, { code: 370, name: "lineweight", parser: ra }, { code: 290, name: "isPlotting", parser: rn }, { code: 6, name: "lineType", parser: ra }, { code: 62, name: "colorIndex", parser: ra }, { code: 70, name: "standardFlag", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nh]);
      var ny = e8([{ code: 9, name: "text", parser: ra }, { code: 45, name: "offsetY", parser: ra }, { code: 44, name: "offsetX", parser: ra }, { code: 50, name: "rotation", parser: ra }, { code: 46, name: "scale", parser: ra }, { code: 340, name: "styleObjectId", parser: ra }, { code: 75, name: "shapeNumber", parser: ra }, { code: 74, name: "elementTypeFlag", parser: ra }, { code: 49, name: "elementLength", parser: ra }], { elementTypeFlag: 0, elementLength: 0 });
      var nD = e8([{ code: 49, name: "pattern", parser(e10, r10) {
        let a10 = {};
        return ny(e10, r10, a10), a10;
      }, isMultiple: true }, { code: 40, name: "totalPatternLength", parser: ra }, { code: 73, name: "numberOfLineTypes", parser: ra }, { code: 72, parser: ra }, { code: 3, name: "description", parser: ra }, { code: 70, name: "standardFlag", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nh]);
      var nT = e8([{ code: 1e3, name: "extendedFont", parser: ra }, { code: 1001 }, { code: 4, name: "bigFont", parser: ra }, { code: 3, name: "font", parser: ra }, { code: 42, name: "lastHeight", parser: ra }, { code: 71, name: "textGenerationFlag", parser: ra }, { code: 50, name: "obliqueAngle", parser: ra }, { code: 41, name: "widthFactor", parser: ra }, { code: 40, name: "fixedTextHeight", parser: ra }, { code: 70, name: "standardFlag", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nh]);
      var nS = [{ code: 13, name: "orthographicOrigin", parser: rt }, { code: 71, name: "orthographicType", parser: ra }, { code: 346, name: "baseUcsHandle", parser: ra }, { code: 146, name: "elevation", parser: ra }, { code: 79, name: "isOrthographic", parser: rn }, { code: 12, name: "yAxis", parser: rt }, { code: 11, name: "xAxis", parser: rt }, { code: 10, name: "origin", parser: rt }, { code: 70, name: "flag", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nh];
      var nO = e8(nS);
      var nA = [{ code: 346, name: "baseUcsId", parser: ra }, { code: 345, name: "ucsId", parser: ra }, { code: 146, name: "elevation", parser: ra }, { code: 79, name: "orthographicType", parser: ra }, { code: 112, name: "ucsYAxis", parser: rt }, { code: 111, name: "ucsXAxis", parser: rt }, { code: 110, name: "ucsOrigin", parser: rt }, { code: 361, name: "sunHardId", parser: ra }, { code: 348, name: "styleHardId", parser: ra }, { code: 334, name: "liveSectionSoftId", parser: ra }, { code: 332, name: "backgroundSoftId", parser: ra }, { code: 73, name: "isPlottable", parser: rn }, { code: 72, name: "isUcsAssociated", parser: rn }, { code: 281, name: "renderMode", parser: ra }, { code: 71, name: "viewMode", parser: ra }, { code: 50, name: "twistAngle", parser: ra }, { code: 44, name: "backClippingPlane", parser: ra }, { code: 43, name: "frontClippingPlane", parser: ra }, { code: 42, name: "lensLength", parser: ra }, { code: 12, name: "target", parser: rt }, { code: 11, name: "direction", parser: rt }, { code: 10, name: "center", parser: rt }, { code: 41, name: "width", parser: ra }, { code: 40, name: "height", parser: ra }, { code: 70, name: "flag", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nh];
      var nC = e8(nA);
      var nL = e8([{ code: [63, 421, 431], name: "ambientColor", parser: ra }, { code: 142, name: "contrast", parser: ra }, { code: 141, name: "brightness", parser: ra }, { code: 282, name: "defaultLightingType", parser: ra }, { code: 292, name: "isDefaultLightingOn", parser: rn }, { code: 348, name: "visualStyleObjectId", parser: ra }, { code: 333, name: "shadePlotObjectId", parser: ra }, { code: 332, name: "backgroundObjectId", parser: ra }, { code: 61, name: "majorGridLines", parser: ra }, { code: 170, name: "shadePlotSetting", parser: ra }, { code: 146, name: "elevation", parser: ra }, { code: 79, name: "orthographicType", parser: ra }, { code: 112, name: "ucsYAxis", parser: rt }, { code: 111, name: "ucsXAxis", parser: rt }, { code: 110, name: "ucsOrigin", parser: rt }, { code: 74, name: "ucsIconSetting", parser: ra }, { code: 71, name: "viewMode", parser: ra }, { code: 281, name: "renderMode", parser: ra }, { code: 1, name: "styleSheet", parser: ra }, { code: [331, 441], name: "frozenLayers", parser: ra, isMultiple: true }, { code: 72, name: "circleSides", parser: ra }, { code: 51, name: "viewTwistAngle", parser: ra }, { code: 50, name: "snapRotationAngle", parser: ra }, { code: 45, name: "viewHeight", parser: ra }, { code: 44, name: "backClippingPlane", parser: ra }, { code: 43, name: "frontClippingPlane", parser: ra }, { code: 42, name: "lensLength", parser: ra }, { code: 41, name: "aspectRatio", parser: ra }, { code: 40, name: "viewHeight", parser: ra }, { code: 17, name: "viewTarget", parser: rt }, { code: 16, name: "viewDirectionFromTarget", parser: rt }, { code: 15, name: "gridSpacing", parser: rt }, { code: 14, name: "snapSpacing", parser: rt }, { code: 13, name: "snapBasePoint", parser: rt }, { code: 12, name: "center", parser: rt }, { code: 11, name: "upperRightCorner", parser: rt }, { code: 10, name: "lowerLeftCorner", parser: rt }, { code: 70, name: "standardFlag", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nh]);
      var nN = { APPID: nb, BLOCK_RECORD: nx, DIMSTYLE: ng, LAYER: nI, LTYPE: nD, STYLE: nT, UCS: nO, VIEW: nC, VPORT: nL };
      var nP = e8([{ code: 70, name: "maxNumberOfEntries", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, { code: 330, name: "ownerObjectId", parser: ra }, { code: 102 }, { code: 360, isMultiple: true }, { code: 102 }, { code: 5, name: "handle", parser: ra }, { code: 2, name: "name", parser: ra }]);
      function nv(e10, r10) {
        let a10 = {};
        for (; !e9(e10, 0, "EOF") && !e9(e10, 0, "ENDSEC"); ) {
          if (e9(e10, 0, "TABLE")) {
            e10 = r10.next();
            let t10 = { entries: [] };
            nP(e10, r10, t10), a10[t10.name] = t10;
          }
          if (e9(e10, 0) && !e9(e10, 0, "ENDTAB")) {
            let t10 = e10.value;
            e10 = r10.next();
            let n10 = nN[t10];
            if (!n10) {
              r10.debug && console.warn(`parseTable: Invalid table name '${t10}'`), e10 = r10.next();
              continue;
            }
            let o2 = {};
            n10(e10, r10, o2), a10[t10]?.entries.push(o2);
          }
          e10 = r10.next();
        }
        return a10;
      }
      function nM(e10, r10) {
        let a10 = {};
        for (; !e9(e10, 0, "EOF") && !e9(e10, 0, "ENDSEC"); ) {
          if (e9(e10, 0, "BLOCK")) {
            let t10 = n_(e10 = r10.next(), r10);
            nc(t10), t10.name && (a10[t10.name] = t10);
          }
          e10 = r10.next();
        }
        return a10;
      }
      function n_(e10, r10) {
        let a10 = {};
        for (; !e9(e10, 0, "EOF"); ) {
          if (e9(e10, 0, "ENDBLK")) {
            for (e10 = r10.next(); !e9(e10, 0, "EOF"); ) {
              if (e9(e10, 100, "AcDbBlockEnd")) return a10;
              e10 = r10.next();
            }
            break;
          }
          switch (e10.code) {
            case 1:
              a10.xrefPath = e10.value;
              break;
            case 2:
              a10.name = e10.value;
              break;
            case 3:
              a10.name2 = e10.value;
              break;
            case 5:
              a10.handle = e10.value;
              break;
            case 8:
              a10.layer = e10.value;
              break;
            case 10:
              a10.position = e5(r10);
              break;
            case 67:
              a10.paperSpace = !!e10.value && 1 == e10.value;
              break;
            case 70:
              0 !== e10.value && (a10.type = e10.value);
              break;
            case 100:
              break;
            case 330:
              a10.ownerHandle = e10.value;
              break;
            case 0:
              a10.entities = nl(e10, r10);
          }
          e10 = r10.next();
        }
        return a10;
      }
      var nF = [{ code: 330, name: "ownerObjectId", parser: ra }, { code: 102, parser: rp }, { code: 102, parser: rp }, { code: 102, parser: rp }, { code: 5, name: "handle", parser: ra }];
      var nk = [{ code: 333, name: "shadePlotId", parser: ra }, { code: 149, name: "imageOriginY", parser: ra }, { code: 148, name: "imageOriginX", parser: ra }, { code: 147, name: "scaleFactor", parser: ra }, { code: 78, name: "shadePlotCustomDPI", parser: ra }, { code: 77, name: "shadePlotResolution", parser: ra }, { code: 76, name: "shadePlotMode", parser: ra }, { code: 75, name: "standardScaleType", parser: ra }, { code: 7, name: "currentStyleSheet", parser: ra }, { code: 74, name: "plotType", parser: ra }, { code: 73, name: "plotRotation", parser: ra }, { code: 72, name: "plotPaperUnit", parser: ra }, { code: 70, name: "layoutFlag", parser: ra }, { code: 143, name: "printScaleDenominator", parser: ra }, { code: 142, name: "printScaleNumerator", parser: ra }, { code: 141, name: "windowAreaYMax", parser: ra }, { code: 140, name: "windowAreaXMax", parser: ra }, { code: 49, name: "windowAreaYMin", parser: ra }, { code: 48, name: "windowAreaXMin", parser: ra }, { code: 47, name: "plotOriginY", parser: ra }, { code: 46, name: "plotOriginX", parser: ra }, { code: 45, name: "paperHeight", parser: ra }, { code: 44, name: "paperWidth", parser: ra }, { code: 43, name: "marginTop", parser: ra }, { code: 42, name: "marginRight", parser: ra }, { code: 41, name: "marginBottom", parser: ra }, { code: 40, name: "marginLeft", parser: ra }, { code: 6, name: "plotViewName", parser: ra }, { code: 4, name: "paperSize", parser: ra }, { code: 2, name: "configName", parser: ra }, { code: 1, name: "pageSetupName", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nF];
      var nw = [{ code: 346, name: "orthographicUcsId", parser: ra }, { code: 345, name: "namedUcsId", parser: ra }, { code: 331, name: "viewportId", parser: ra }, { code: 330, name: "paperSpaceTableId", parser: ra }, { code: 76, name: "orthographicType", parser: ra }, { code: 17, name: "ucsYAxis", parser: rt }, { code: 16, name: "ucsXAxis", parser: rt }, { code: 13, name: "ucsOrigin", parser: rt }, { code: 146, name: "elevation", parser: ra }, { code: 15, name: "maxExtent", parser: rt }, { code: 14, name: "minExtent", parser: rt }, { code: 12, name: "insertionPoint", parser: rt }, { code: 11, name: "maxLimit", parser: rt }, { code: 10, name: "minLimit", parser: rt }, { code: 71, name: "tabOrder", parser: ra }, { code: 70, name: "controlFlag", parser: ra }, { code: 1, name: "layoutName", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nk];
      var nR = [{ code: 3, name: "entries", parser: (e10, r10) => {
        let a10 = { name: e10.value };
        return 350 === (e10 = r10.next()).code ? a10.objectSoftId = e10.value : 360 === e10.code ? a10.objectHardId = e10.value : r10.rewind(), a10;
      }, isMultiple: true }, { code: 281, name: "recordCloneFlag", parser: ra }, { code: 280, name: "isHardOwned", parser: rn }, { code: 100, name: "subclassMarker", parser: ra }, ...nF];
      var nV = [{ code: 40, name: "wcsToOCSTransform", parser: nB }, { code: 40, name: "ocsToWCSTransform", parser: nB }, { code: 41, name: "backClippingDistance", parser: ra }, { code: 73, name: "isBackClipping", parser: rn, pushContext: true }, { code: 40, name: "frontClippingDistance", parser: ra }, { code: 72, name: "isFrontClipping", parser: rn, pushContext: true }, { code: 71, name: "isClipBoundaryDisplayed", parser: rn }, { code: 11, name: "position", parser: rt }, { code: 210, name: "normal", parser: rt }, { code: 10, name: "boundaryVertices", parser: rt, isMultiple: true }, { code: 70, name: "boundaryCount", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, { code: 100 }, ...nF];
      function nB(e10, r10) {
        let a10 = [];
        for (let t10 = 0; t10 < 3 && e9(e10, 40); ++t10) {
          let t11 = [];
          for (let a11 = 0; a11 < 4 && e9(e10, 40); ++a11) t11.push(e10.value), e10 = r10.next();
          a10.push(t11);
        }
        return r10.rewind(), a10;
      }
      var nU = [{ code: 330, name: "imageDefReactorIdSoft", isMultiple: true, parser: ra }, { code: 90, name: "version", parser: ra }, { code: 1, name: "fileName", parser: ra }, { code: 10, name: "size", parser: rt }, { code: 11, name: "sizeOfOnePixel", parser: rt }, { code: 280, name: "isLoaded", parser: ra }, { code: 281, name: "resolutionUnits", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }];
      var nG = [{ code: 179, name: "unknown1", parser: ra }, { code: 170, name: "contentType", parser: ra }, { code: 171, name: "drawMLeaderOrderType", parser: ra }, { code: 172, name: "drawLeaderOrderType", parser: ra }, { code: 90, name: "maxLeaderSegmentPoints", parser: ra }, { code: 40, name: "firstSegmentAngleConstraint", parser: ra }, { code: 41, name: "secondSegmentAngleConstraint", parser: ra }, { code: 173, name: "leaderLineType", parser: ra }, { code: 91, name: "leaderLineColor", parser: ra }, { code: 340, name: "leaderLineTypeId", parser: ra }, { code: 92, name: "leaderLineWeight", parser: ra }, { code: 290, name: "landingEnabled", parser: rn }, { code: 42, name: "landingGap", parser: ra }, { code: 291, name: "doglegEnabled", parser: rn }, { code: 43, name: "doglegLength", parser: ra }, { code: 3, name: "description", parser: ra }, { code: 341, name: "arrowheadId", parser: ra }, { code: 44, name: "arrowheadSize", parser: ra }, { code: 300, name: "defaultMTextContents", parser: ra }, { code: 342, name: "textStyleId", parser: ra }, { code: 174, name: "textLeftAttachmentType", parser: ra }, { code: 175, name: "textAngleType", parser: ra }, { code: 176, name: "textAlignmentType", parser: ra }, { code: 178, name: "textRightAttachmentType", parser: ra }, { code: 93, name: "textColor", parser: ra }, { code: 45, name: "textHeight", parser: ra }, { code: 292, name: "textFrameEnabled", parser: rn }, { code: 297, name: "textAlignAlwaysLeft", parser: rn }, { code: 46, name: "alignSpace", parser: ra }, { code: 343, name: "blockContentId", parser: ra }, { code: 94, name: "blockContentColor", parser: ra }, { code: 47, name: "blockContentScale.x", parser: ra }, { code: 49, name: "blockContentScale.y", parser: ra }, { code: 140, name: "blockContentScale.z", parser: ra }, { code: 293, name: "blockContentScaleEnabled", parser: rn }, { code: 141, name: "blockContentRotation", parser: ra }, { code: 294, name: "blockContentRotationEnabled", parser: rn }, { code: 177, name: "blockContentConnectionType", parser: ra }, { code: 142, name: "scale", parser: ra }, { code: 295, name: "overwritePropertyValue", parser: rn }, { code: 296, name: "annotative", parser: rn }, { code: 143, name: "breakGapSize", parser: ra }, { code: 271, name: "textAttachmentDirection", parser: ra }, { code: 272, name: "bottomTextAttachmentDirection", parser: ra }, { code: 273, name: "topTextAttachmentDirection", parser: ra }, { code: 298, name: "unknown2", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nF];
      function nH(e10, r10, a10) {
        e10.elements || (e10.elements = []);
        let t10 = e10.elements.find((e11) => void 0 === e11[r10]);
        if (t10) {
          t10[r10] = a10;
          return;
        }
        e10.elements.push({ [r10]: a10 });
      }
      var nj = [{ code: 6, parser: function({ value: e10 }, r10, a10) {
        nH(a10, "lineType", e10);
      }, isMultiple: true }, { code: 62, parser: function({ value: e10 }, r10, a10) {
        if (void 0 === a10.fillColorIndex && !a10.elements?.length) {
          a10.fillColorIndex = e10;
          return;
        }
        nH(a10, "colorIndex", e10);
      }, isMultiple: true }, { code: 420, parser: function({ value: e10 }, r10, a10) {
        if (void 0 === a10.fillColor && !a10.elements?.length) {
          a10.fillColor = e10;
          return;
        }
        nH(a10, "color", e10);
      }, isMultiple: true }, { code: 49, parser: function({ value: e10 }, r10, a10) {
        nH(a10, "offset", e10);
      }, isMultiple: true }, { code: 71, name: "elementCount", parser: ra }, { code: 52, name: "endAngle", parser: ra }, { code: 51, name: "startAngle", parser: ra }, { code: 3, name: "description", parser: ra }, { code: 70, name: "flags", parser: ra }, { code: 2, name: "styleName", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nF];
      var nW = [{ code: 340, name: "entityIds", parser: ra, isMultiple: true }, { code: 71, name: "isSelectable", parser: rn }, { code: 70, name: "isUnnamed", parser: rn }, { code: 300, name: "description", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nF];
      var nY = [{ code: 8, name: "layerNames", parser: ra, isMultiple: true }, { code: 100, name: "subclassMarker", parser: ra }, { code: 100, name: "filterSubclassMarker", parser: ra }, ...nF];
      var nX = [{ code: 90, name: "idBufferEntryCounts", parser: ra, isMultiple: true }, { code: 360, name: "idBufferIds", parser: ra, isMultiple: true }, { code: 8, name: "layerNames", parser: ra, isMultiple: true }, { code: 100, name: "subclassMarker", parser: ra }, { code: 40, name: "timeStamp", parser: ra }, { code: 100, name: "indexSubclassMarker", parser: ra }, ...nF];
      var nz = [{ code: 75, name: "hasLastPointRef", parser: rn }, { code: 1, name: "pointRefs", parser: function(e10, r10) {
        let a10 = { className: e10.value };
        for (; ; ) switch ((e10 = r10.next()).code) {
          case 72:
            a10.objectOsnapType = e10.value;
            continue;
          case 331:
            a10.mainObjectId = e10.value;
            continue;
          case 73:
            a10.mainObjectSubentityType = e10.value;
            continue;
          case 91:
            a10.mainObjectGsMarker = e10.value;
            continue;
          case 301:
            a10.mainObjectXrefHandle = e10.value;
            continue;
          case 40:
            a10.nearOsnapGeometryParameter = e10.value;
            continue;
          case 10:
            {
              let e11 = e5(r10);
              a10.osnapPoint = "z" in e11 ? e11 : { ...e11, z: 0 };
            }
            continue;
          case 332:
            a10.intersectionObjectId = e10.value;
            continue;
          case 74:
            a10.intersectionObjectSubentityType = e10.value;
            continue;
          case 92:
            a10.intersectionObjectGsMarker = e10.value;
            continue;
          case 302:
            a10.intersectionObjectXrefHandle = e10.value;
            continue;
          default:
            return r10.rewind(), a10;
        }
      }, isMultiple: true }, { code: 71, name: "rotatedDimensionType", parser: ra }, { code: 70, name: "transSpaceFlag", parser: rn }, { code: 90, name: "associativityFlag", parser: ra }, { code: 330, name: "dimensionObjectId", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nF];
      var nK = { LAYOUT: nw, PLOTSETTINGS: nk, DICTIONARY: nR, SPATIAL_FILTER: nV, IMAGEDEF: nU, MLEADERSTYLE: nG, MLINESTYLE: nj, GROUP: nW, LAYER_FILTER: nY, LAYER_INDEX: nX, DIMASSOC: nz };
      function nZ(e10, r10) {
        let a10 = [];
        for (; 0 !== e10.code || !["EOF", "ENDSEC"].includes(e10.value); ) {
          let t10 = e10.value, n10 = nK[t10];
          if (0 === e10.code && n10?.length) {
            let o2 = e8(n10), s2 = { name: t10 };
            o2(e10 = r10.next(), r10, s2) ? (a10.push(s2), e10 = r10.peek()) : e10 = r10.next();
          } else e10 = r10.next();
        }
        return { byName: rZ(a10, ({ name: e11 }) => e11) };
      }
      var n$ = new Uint8Array([...new TextEncoder().encode("AutoCAD Binary DXF\r\n"), 26, 0]);
      var nJ = new Set(n8(290, 300));
      var nq = /* @__PURE__ */ new Set([...n8(60, 80), ...n8(170, 180), ...n8(270, 290), ...n8(370, 390), ...n8(400, 410), ...n8(1060, 1071)]);
      var nQ = /* @__PURE__ */ new Set([...n8(90, 100), ...n8(420, 430), ...n8(440, 460), 1071]);
      var n0 = new Set(n8(160, 170));
      var n1 = /* @__PURE__ */ new Set([...n8(10, 60), ...n8(110, 150), ...n8(210, 240), ...n8(460, 470), ...n8(1010, 1060)]);
      var n2 = /* @__PURE__ */ new Set([...n8(310, 320), 1004]);
      function n4(e10) {
        if (e10.length < n$.length) return false;
        for (let r10 = 0; r10 < n$.length; r10++) if (e10[r10] !== n$[r10]) return false;
        return true;
      }
      function n3(e10) {
        return (65279 === e10.charCodeAt(0) ? e10.slice(1) : e10).startsWith("AutoCAD Binary DXF");
      }
      function n7(e10, r10 = {}) {
        if (!n4(e10)) throw Error("Not a binary DXF file.");
        let { dxfVersion: a10, encoding: t10, r12: n10 } = (function(e11, r11, a11) {
          let t11, n11 = !(function(e12) {
            let r12 = n$.length;
            return e12.length < r12 + 9 || (0 === e12[r12] && 0 === e12[r12 + 1] ? "SECTION" === oe(e12.subarray(r12 + 2, r12 + 9)) : 0 !== e12[r12] || "SECTION" !== oe(e12.subarray(r12 + 1, r12 + 8)));
          })(e11), o3 = new DataView(e11.buffer, e11.byteOffset, e11.byteLength), s3 = n6(a11), i3 = "AC1009", c3 = r11, d2 = n$.length, l2 = Math.min(e11.length, d2 + 8192);
          for (; d2 < l2; ) {
            let [r12, a12] = n9(e11, d2, n11), [l3, p2] = n5(e11, o3, a12, r12, c3, s3);
            if (9 === r12 && "$ACADVER" === l3) {
              let [r13, a13] = n9(e11, p2, n11), [t12, c4] = n5(e11, o3, a13, r13, "utf-8", s3);
              1 === r13 && (i3 = t12), d2 = c4;
              continue;
            }
            if (9 === r12 && "$DWGCODEPAGE" === l3) {
              let [r13, a13] = n9(e11, p2, n11), [i4, c4] = n5(e11, o3, a13, r13, "ascii", s3);
              (3 === r13 || 1 === r13) && (t11 = i4), d2 = c4;
              continue;
            }
            if (d2 = p2, 0 === r12 && ("ENDSEC" === l3 || "EOF" === l3)) break;
          }
          return i3 >= "AC1021" ? c3 = "utf-8" : t11 && (c3 = (function(e12) {
            let r12 = /^ANSI_(\d+)$/i.exec(e12);
            if (!r12) return;
            let a12 = r12[1];
            return "1252" === a12 ? "windows-1252" : "949" === a12 ? "euc-kr" : `windows-${a12}`;
          })(t11) ?? r11), { dxfVersion: i3, encoding: c3, r12: n11 };
        })(e10, r10.encoding ?? "windows-1252", r10.encodingFailureFatal ?? false), o2 = [], s2 = new DataView(e10.buffer, e10.byteOffset, e10.byteLength), i2 = n6(r10.encodingFailureFatal ?? false), c2 = n$.length;
        for (; c2 < e10.length; ) {
          let [r11, a11] = n9(e10, c2, n10), [d2, l2] = n5(e10, s2, c2 = a11, r11, t10, i2);
          if (c2 = l2, o2.push(String(r11), d2), 0 === r11 && "EOF" === d2) break;
        }
        if (o2.length < 2 || "EOF" !== o2[o2.length - 1]) throw Error(`Binary DXF ended without EOF group (version ${a10}, offset ${c2}).`);
        return o2;
      }
      function n9(e10, r10, a10) {
        if (a10) {
          let a11 = e10[r10];
          return r10 += 1, 255 === a11 && (a11 = e10[r10] | e10[r10 + 1] << 8, r10 += 2), [a11, r10];
        }
        return [e10[r10] | e10[r10 + 1] << 8, r10 + 2];
      }
      function n5(e10, r10, a10, t10, n10, o2) {
        var s2, i2;
        let c2;
        if (n2.has(t10)) {
          let r11 = e10[a10];
          a10 += 1;
          let t11 = e10.subarray(a10, a10 + r11);
          return a10 += r11, [(function(e11) {
            let r12 = "";
            for (let a11 = 0; a11 < e11.length; a11++) r12 += e11[a11].toString(16).padStart(2, "0");
            return r12;
          })(t11), a10];
        }
        if (nJ.has(t10)) return [0 !== e10[a10] ? "1" : "0", a10 + 1];
        if (nq.has(t10)) return [String(r10.getInt16(a10, true)), a10 + 2];
        if (nQ.has(t10)) return [String(r10.getInt32(a10, true)), a10 + 4];
        if (n0.has(t10)) return [String(Number(r10.getBigInt64(a10, true))), a10 + 8];
        if (n1.has(t10)) return [String(r10.getFloat64(a10, true)), a10 + 8];
        let d2 = a10, l2 = d2;
        for (; l2 < e10.length && 0 !== e10[l2]; ) l2++;
        return [(s2 = o2, i2 = n10, (c2 = s2.byEncoding.get(i2)) || (c2 = new TextDecoder(i2, { fatal: s2.fatal }), s2.byEncoding.set(i2, c2)), c2).decode(e10.subarray(d2, l2)), l2 + 1];
      }
      function n6(e10) {
        return { fatal: e10, byEncoding: /* @__PURE__ */ new Map() };
      }
      function n8(e10, r10) {
        let a10 = [];
        for (let t10 = e10; t10 < r10; t10++) a10.push(t10);
        return a10;
      }
      function oe(e10) {
        return new TextDecoder("ascii").decode(e10);
      }
      function or(e10) {
        if (n3(65279 === e10.charCodeAt(0) ? e10.slice(1) : e10)) throw Error("Binary DXF cannot be parsed from a text string. Read the file as ArrayBuffer/Uint8Array and use DxfParser.parseBuffer() instead.");
        return (65279 === e10.charCodeAt(0) ? e10.slice(1) : e10).split(/\r\n|\r|\n/g);
      }
      function oa(e10, r10 = {}) {
        return n4(e10) ? n7(e10, { encoding: r10.encoding, encodingFailureFatal: r10.encodingFailureFatal }) : or(new TextDecoder(r10.encoding ?? "utf-8", { fatal: r10.encodingFailureFatal ?? false }).decode(e10));
      }
      function ot(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var on = class {
        constructor() {
          ot(this, "encoding", "utf-8"), ot(this, "encodingFailureFatal", false), ot(this, "thumbnailImageFormat", "base64");
        }
      };
      var oo = class extends EventTarget {
        parseSync(e10, r10 = false) {
          return this.parseLines(or(e10), r10);
        }
        parseBuffer(e10, r10 = false) {
          return this.parseLines(oa(e10, { encoding: this._options.encoding, encodingFailureFatal: this._options.encodingFailureFatal }), r10);
        }
        parseStream(e10) {
          let r10 = [], a10 = this;
          return new Promise((t10, n10) => {
            e10.on("data", (e11) => {
              "string" == typeof e11 ? r10.push(new TextEncoder().encode(e11)) : r10.push(e11);
            }), e10.on("end", () => {
              try {
                let e11 = r10.reduce((e12, r11) => e12 + r11.length, 0), n11 = new Uint8Array(e11), o2 = 0;
                for (let e12 of r10) n11.set(e12, o2), o2 += e12.length;
                t10(a10.parseBuffer(n11));
              } catch (e11) {
                n10(e11);
              }
            }), e10.on("error", (e11) => {
              n10(e11);
            });
          });
        }
        async parseFromUrl(e10, r10) {
          let a10 = await fetch(e10, r10);
          if (!a10.ok) throw Error(`Failed to fetch DXF: ${a10.status} ${a10.statusText}`);
          let t10 = await a10.arrayBuffer();
          if (0 === t10.byteLength) throw Error(`Failed to fetch DXF: empty response body from ${e10}`);
          return this.parseBuffer(new Uint8Array(t10));
        }
        parseLines(e10, r10 = false) {
          let a10 = new nu(e10, r10);
          if (!a10.hasNext()) throw Error("Empty file");
          return this.parseAll(a10);
        }
        parseAll(e10) {
          let r10 = { header: {}, blocks: {}, entities: [], tables: {}, objects: { byName: {}, byTree: void 0 } }, a10 = e10.next();
          for (; !e9(a10, 0, "EOF"); ) e9(a10, 0, "SECTION") && (e9(a10 = e10.next(), 2, "HEADER") ? r10.header = nf(a10 = e10.next(), e10) : e9(a10, 2, "CLASSES") ? rd(a10 = e10.next(), e10, r10) : e9(a10, 2, "BLOCKS") ? r10.blocks = nM(a10 = e10.next(), e10) : e9(a10, 2, "ENTITIES") ? r10.entities = nl(a10 = e10.next(), e10) : e9(a10, 2, "TABLES") ? r10.tables = nv(a10 = e10.next(), e10) : e9(a10, 2, "OBJECTS") ? r10.objects = nZ(a10 = e10.next(), e10) : e9(a10, 2, "THUMBNAILIMAGE") && (r10.thumbnailImage = (function(e11, r11, a11 = "base64") {
            let t10, n10 = "", o2 = 0;
            for (; !e9(e11, 0, "EOF") && !e9(e11, 0, "ENDSEC"); ) 90 === e11.code ? o2 = e11.value : 310 === e11.code && (n10 += e11.value), e11 = r11.next();
            if ("hex" === a11) t10 = n10;
            else {
              let e12 = Buffer.from(n10, "hex");
              t10 = "buffer" === a11 ? e12 : e12.toString("base64");
            }
            return { size: o2, data: t10 };
          })(a10 = e10.next(), e10, this._options.thumbnailImageFormat))), a10 = e10.next();
          return r10;
        }
        constructor(e10 = {}) {
          super(), ot(this, "_options", void 0);
          let r10 = new on();
          this._options = Object.assign(r10, e10);
        }
      };
      var os = [0, 16711680, 16776960, 65280, 65535, 255, 16711935, 16777215, 8421504, 12632256, 16711680, 16744319, 13369344, 13395558, 10027008, 10046540, 8323072, 8339263, 4980736, 4990502, 16727808, 16752511, 13382400, 13401958, 10036736, 10051404, 8331008, 8343359, 4985600, 4992806, 16744192, 16760703, 13395456, 13408614, 10046464, 10056268, 8339200, 8347455, 4990464, 4995366, 16760576, 16768895, 13408512, 13415014, 10056192, 10061132, 8347392, 8351551, 4995328, 4997670, 16776960, 16777087, 13421568, 13421670, 10000384, 10000460, 8355584, 8355647, 5000192, 5000230, 12582656, 14679935, 10079232, 11717734, 7510016, 8755276, 6258432, 7307071, 3755008, 4344870, 8388352, 12582783, 6736896, 10079334, 5019648, 7510092, 4161280, 6258495, 2509824, 3755046, 4194048, 10485631, 3394560, 8375398, 2529280, 6264908, 2064128, 5209919, 1264640, 3099686, 65280, 8388479, 52224, 6736998, 38912, 5019724, 32512, 4161343, 19456, 2509862, 65343, 8388511, 52275, 6737023, 38950, 5019743, 32543, 4161359, 19475, 2509871, 65407, 8388543, 52326, 6737049, 38988, 5019762, 32575, 4161375, 19494, 2509881, 65471, 8388575, 52377, 6737074, 39026, 5019781, 32607, 4161391, 19513, 2509890, 65535, 8388607, 52428, 6737100, 39064, 5019800, 32639, 4161407, 19532, 2509900, 49151, 8380415, 39372, 6730444, 29336, 5014936, 24447, 4157311, 14668, 2507340, 32767, 8372223, 26316, 6724044, 19608, 5010072, 16255, 4153215, 9804, 2505036, 16383, 8364031, 13260, 6717388, 9880, 5005208, 8063, 4149119, 4940, 2502476, 255, 8355839, 204, 6710988, 152, 5000344, 127, 4145023, 76, 2500172, 4129023, 10452991, 3342540, 8349388, 2490520, 6245528, 2031743, 5193599, 1245260, 3089996, 8323327, 12550143, 6684876, 10053324, 4980888, 7490712, 4128895, 6242175, 2490444, 3745356, 12517631, 14647295, 10027212, 11691724, 7471256, 8735896, 6226047, 7290751, 3735628, 4335180, 16711935, 16744447, 13369548, 13395660, 9961624, 9981080, 8323199, 8339327, 4980812, 4990540, 16711871, 16744415, 13369497, 13395634, 9961586, 9981061, 8323167, 8339311, 4980793, 4990530, 16711807, 16744383, 13369446, 13395609, 9961548, 9981042, 8323135, 8339295, 4980774, 4990521, 16711743, 16744351, 13369395, 13395583, 9961510, 9981023, 8323103, 8339279, 4980755, 4990511, 3355443, 5987163, 8684676, 11382189, 14079702, 16777215];
      var oi = ((eu = {})[eu.NOT_APPLICABLE = 0] = "NOT_APPLICABLE", eu[eu.KEEP_EXISTING = 1] = "KEEP_EXISTING", eu[eu.USE_CLONE = 2] = "USE_CLONE", eu[eu.XREF_VALUE_NAME = 3] = "XREF_VALUE_NAME", eu[eu.VALUE_NAME = 4] = "VALUE_NAME", eu[eu.UNMANGLE_NAME = 5] = "UNMANGLE_NAME", eu);
      var oc = ((em = {})[em.NOUNIT = 0] = "NOUNIT", em[em.CENTIMETERS = 2] = "CENTIMETERS", em[em.INCH = 5] = "INCH", em);
      var od = ((ef = {})[ef.PSLTSCALE = 1] = "PSLTSCALE", ef[ef.LIMCHECK = 2] = "LIMCHECK", ef);
      var ol = ((eh = {})[eh.INCHES = 0] = "INCHES", eh[eh.MILLIMETERS = 1] = "MILLIMETERS", eh[eh.PIXELS = 2] = "PIXELS", eh);
      var op = ((eE = {})[eE.LAST_SCREEN_DISPLAY = 0] = "LAST_SCREEN_DISPLAY", eE[eE.DRAWING_EXTENTS = 1] = "DRAWING_EXTENTS", eE[eE.DRAWING_LIMITS = 2] = "DRAWING_LIMITS", eE[eE.VIEW_SPECIFIED = 3] = "VIEW_SPECIFIED", eE[eE.WINDOW_SPECIFIED = 4] = "WINDOW_SPECIFIED", eE[eE.LAYOUT_INFORMATION = 5] = "LAYOUT_INFORMATION", eE);
      var ou = ((eb = {})[eb.AS_DISPLAYED = 0] = "AS_DISPLAYED", eb[eb.WIREFRAME = 1] = "WIREFRAME", eb[eb.HIDDEN = 2] = "HIDDEN", eb[eb.RENDERED = 3] = "RENDERED", eb);
      var om = ((ex = {})[ex.DRAFT = 0] = "DRAFT", ex[ex.PREVIEW = 1] = "PREVIEW", ex[ex.NORMAL = 2] = "NORMAL", ex[ex.PRESENTATION = 3] = "PRESENTATION", ex[ex.MAXIMUM = 4] = "MAXIMUM", ex[ex.CUSTOM = 5] = "CUSTOM", ex);
      var of = [{ code: 280, name: "cloneFlag", parser(e10, r10, a10) {
        var t10;
        let n10 = e10.value;
        for (e10 = r10.next(), a10.data = []; 1 <= (t10 = e10.code) && t10 <= 369 && 5 !== t10 && 105 !== t10; ) a10.data.push(e10), e10 = r10.next();
        return r10.rewind(), n10;
      } }, { code: 100, name: "subclassMarker", parser: ra }, ...nF];
      var oh = ((eg = {})[eg.NONE = 0] = "NONE", eg[eg.AbsoluteRotation = 1] = "AbsoluteRotation", eg[eg.TextEmbedded = 2] = "TextEmbedded", eg[eg.ShapeEmbedded = 4] = "ShapeEmbedded", eg);
      var oE = ((eI = {})[eI.PaperSpace = 1] = "PaperSpace", eI);
      var ob = ((ey = {})[ey.XrefDependent = 16] = "XrefDependent", ey[ey.XrefResolved = 32] = "XrefResolved", ey[ey.Referenced = 64] = "Referenced", ey);
      var ox = ((eD = {})[eD.Off = 0] = "Off", eD[eD.Perspective = 1] = "Perspective", eD[eD.ClipFront = 2] = "ClipFront", eD[eD.ClipBack = 4] = "ClipBack", eD[eD.UcsFollow = 8] = "UcsFollow", eD[eD.ClipFrontByFrontZ = 16] = "ClipFrontByFrontZ", eD);
      function og(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var oI = class {
        parseStart(e10) {
          this.startCode = e10.code;
        }
        setPoint(e10) {
          if (this.code = e10.code, this.value = e10.value, this.startCode === this.code && (this.x = this.value), this.startCode === this.code + 10) this.y = this.value;
          else {
            let e11 = { x: this.x ?? 0, y: this.y ?? 0, z: this.z ?? 0 };
            return this.reset(), e11;
          }
          if (this.startCode === this.code + 20) this.z = this.value;
          else {
            let e11 = { x: this.x ?? 0, y: this.y ?? 0, z: this.z ?? 0 };
            return this.reset(), e11;
          }
        }
        reset() {
          this.x = void 0, this.y = void 0, this.z = void 0;
        }
        constructor() {
          og(this, "point", {}), og(this, "startCode", 0), og(this, "code", 0), og(this, "value", 0), og(this, "x", void 0), og(this, "y", void 0), og(this, "z", void 0);
        }
      };
      function oy(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var oD = class {
        constructor() {
          oy(this, "encoding", "utf-8"), oy(this, "encodingFailureFatal", false);
        }
      };
      var oT = class extends Error {
        constructor(e10, r10, a10) {
          let t10 = `[Line ${r10}]: ${e10}`;
          a10?.cause && (t10 += `
Caused by ${a10.cause.toString()}
${a10.cause.stack}`), super(t10), oy(this, "line", void 0), this.line = r10;
        }
      };
      var oS = class extends EventTarget {
        Feed(e10, r10 = false) {
          let a10 = this._decoder.decode(e10 ?? void 0, { stream: !r10 });
          this.FeedString(a10, r10);
        }
        FeedString(e10, r10 = false) {
          if (this._finalChunkSeen) throw Error("Data fed after final chunk processed");
          r10 && (this._finalChunkSeen = true), this._curChunk += e10, this._ProcessCurChunk(), r10 && this._Finalize();
        }
        _Finalize() {
        }
        async FeedFile(e10, r10) {
          let a10 = e10.byteLength;
          for (let t10 = 0; t10 < a10; t10 += 65536) {
            r10?.throwIfAborted();
            let n10 = Math.min(a10 - t10, 65536), o2 = await e10.slice(t10, t10 + n10);
            this.Feed(o2, t10 + n10 >= a10);
          }
        }
        _ProcessCurChunk() {
          for (let e10 of this._ConsumeCurChunkLines()) if (this._ProcessLine(e10), this._curLineNum++, !this._eof && "HEADER" === this._curSection) {
            let e11 = this._curValue.value;
            9 === this._curValue.code ? this._currVarName = e11 : 10 === this._curValue.code ? this._pointParser.parseStart(this._curValue) : this._pointParser.startCode === this._curValue.code || this._pointParser.startCode + 10 === this._curValue.code || this._pointParser.startCode + 20 === this._curValue.code ? e11 = this._pointParser.setPoint(this._curValue) : this._currVarName && (this.dxf.header[this._currVarName] = e11);
          }
        }
        *_ConsumeCurChunkLines() {
          let e10 = 0, r10 = this._curChunk.length;
          for (; e10 < r10; ) {
            let a10 = this._curChunk.indexOf("\r", e10), t10 = 0;
            if (a10 >= 0 ? (t10 = a10 + 1) < r10 && "\n" == this._curChunk.charAt(t10) && t10++ : (a10 = this._curChunk.indexOf("\n", e10)) >= 0 && (t10 = a10 + 1), a10 < 0) break;
            yield this._curChunk.substring(e10, a10), e10 = t10;
          }
          0 != e10 && (this._curChunk = this._curChunk.substring(e10));
        }
        _ProcessLine(e10) {
          if (null === this._curGroupCode) {
            let r11 = e10.trim();
            this._curGroupCode = parseInt(r11), isNaN(this._curGroupCode) && this._Error("Bad group code: " + r11);
            return;
          }
          let r10 = new oO(this._curGroupCode, e10);
          if (!e9(r10, 0, "EOF")) {
            switch (r10.value) {
              case "SECTION":
                this._curSection = "SECTION";
                break;
              case "HEADER":
                this._curSection = "HEADER";
                break;
              case "BLOCKS":
                this._curSection = "BLOCKS";
                break;
              case "ENTITIES":
                this._curSection = "ENTITIES";
                break;
              case "TABLES":
                this._curSection = "TABLES";
                break;
              case "OBJECTS":
                this._curSection = "OBJECTS";
            }
            this._eof = false;
          }
          e9(r10, 0, "EOF") && (this._eof = true), this._curValue = r10, this._curGroupCode = null;
        }
        _Error(e10, r10 = null) {
          let a10;
          throw r10 && (a10 = { cause: r10 }), new oT(e10, this._curLineNum, a10);
        }
        constructor(e10 = new oD()) {
          super(), oy(this, "dxf", { header: {}, blocks: {}, entities: [], tables: {}, objects: { byName: {}, byTree: void 0 } }), oy(this, "_decoder", void 0), oy(this, "_pointParser", void 0), oy(this, "_finalChunkSeen", false), oy(this, "_curChunk", ""), oy(this, "_curGroupCode", null), oy(this, "_curLineNum", 1), oy(this, "_eof", false), oy(this, "_curValue", { code: 0, value: 0 }), oy(this, "_curSection", ""), oy(this, "_currVarName", ""), this._decoder = new TextDecoder(e10.encoding, { fatal: e10.encodingFailureFatal }), this._pointParser = new oI();
        }
      };
      var oO = class {
        constructor(e10, r10) {
          oy(this, "code", void 0), oy(this, "value", void 0), this.code = e10, this.value = nm(e10, r10);
        }
      };
      var oA = false;
      exports.Abort = e6, exports.AcadProxyEntityClassId = rE, exports.AcadProxyEntityParser = rh, exports.AcadProxyOriginalDataFormat = rb, exports.AlignedDimensionSnippets = rL, exports.AngularDimensionSnippets = rN, exports.AppIdTableParserSnippets = nE, exports.ArcDimensionEntitySnippet = rF, exports.ArcDimensionParser = rk, exports.ArcEntityParser = rS, exports.ArcSymbolType = rO, exports.AttDefEntityParser = rK, exports.AttDefMTextFlag = rR, exports.AttachmentPoint = eC, exports.AttenuationType = aq, exports.AttributeEntityParser = r9, exports.AttributeFlag = rw, exports.BINARY_DXF_SENTINEL = n$, exports.BlockTypeFlag = eT, exports.BodyEntityParser = r8, exports.BoundaryPathEdgeType = eK, exports.BoundaryPathTypeFlag = ez, exports.CircleEntityParser = at, exports.CircularEdgeSnippets = af, exports.ColorCode = eS, exports.CommonBoundaryPathDataSnippets = au, exports.CommonDimensionSnippets = rC, exports.CommonEntitySnippets = rg, exports.CommonObjectSnippets = nF, exports.CommonTableEntryParserSnippets = nh, exports.DefaultDxfHeaderVariables = e$, exports.DefaultLightingType = e4, exports.DefaultShapeEntity = tB, exports.DefaultTextEntity = rH, exports.DictionarySnippets = nR, exports.DimAssocSnippets = nz, exports.DimStyleVariablesSchema = rA, exports.DimensionAngularUnit = eB, exports.DimensionFractionFormat = eR, exports.DimensionParser = r_, exports.DimensionSnippets = rM, exports.DimensionTextFill = ew, exports.DimensionTextFit = ev, exports.DimensionTextHorizontal = eF, exports.DimensionTextLineSpacing = eL, exports.DimensionTextMoveRule = eP, exports.DimensionTextVertical = eN, exports.DimensionToleranceTextVertical = ek, exports.DimensionType = eA, exports.DimensionUnit = eV, exports.DimensionZeroSuppression = eM, exports.DimensionZeroSuppressionAngular = e_, exports.DxfArrayScanner = nu, exports.DxfClassParserSnippets = rs, exports.DxfClassesParserSnippets = rc, exports.DxfParser = oo, exports.DxfParserOptions = on, exports.DxfParsingError = oT, exports.DxfStreamParser = oS, exports.DxfStreamParserOptions = oD, exports.EdgeBoundaryPathDataSnippets = ax, exports.EllipseEdgeSnippets = ah, exports.EllipseEntityParser = ai, exports.FaceEdgeInvisibility = ap, exports.FaceEntityParser = al, exports.GroupSnippets = nW, exports.HatchAssociativity = eG, exports.HatchBoundaryAnnotation = eW, exports.HatchEntityParser = aC, exports.HatchGradientColorFlag = eX, exports.HatchGradientFlag = eY, exports.HatchPatternType = ej, exports.HatchSolidFill = eU, exports.HatchStyle = eH, exports.Identity = ra, exports.ImageClipMode = aF, exports.ImageClippingBoundaryType = a_, exports.ImageDefSnippets = nU, exports.ImageDisplayFlag = nt, exports.ImageEntityParser = av, exports.ImageFlags = aM, exports.ImageResolutionUnits = oc, exports.InsertEntityParser = aV, exports.LWPolylineFlag = a3, exports.LWPolylineParser = a4, exports.LayerFilterSnippets = nY, exports.LayerIndexSnippets = nX, exports.LayoutControlFlag = od, exports.LayoutSnippets = nw, exports.LeaderCreationFlag = aj, exports.LeaderEntityParser = aH, exports.LightEntityParser = a$, exports.LightEntitySnippet = aZ, exports.LightType = aJ, exports.LineEdgeSnippets = am, exports.LineEntityParser = az, exports.LineTypeElementType = oh, exports.MLeaderStyleSnippets = nG, exports.MLineDXFEntitySnippet = tr, exports.MLineElementParser = a8, exports.MLineEntityParser = ta, exports.MLineFlags = tn, exports.MLineJustification = tt, exports.MLineSegmentParser = te, exports.MLineStyleSnippets = nj, exports.MTextDrawingDirection = to, exports.MTextEntityParser = r2, exports.MTextEntityParserSnippets = r1, exports.Measurement = eq, exports.MeshEntityParser = a5, exports.MultiLeaderEntityParser = tm, exports.ObscuredLineTypes = eZ, exports.OrdinateDimensionSnippets = rP, exports.OrthographicType = e2, exports.PlotPaperUnit = ol, exports.PlotSettingsSnippets = nk, exports.PlotStyleType = e3, exports.PlotType = op, exports.PointEntityParser = tb, exports.PointParser = rt, exports.PolylineFlag = tA, exports.PolylineParser = tO, exports.PolylineSnippets = ag, exports.ProxyCapabilityFlag = e7, exports.RadialDimensionSnippets = rv, exports.RayParser = tP, exports.RecordCloneFlag = oi, exports.RegionEntityParser = t_, exports.RenderMode = e0, exports.ReservedLineweight = eJ, exports.SPLINE_SUBDIVISION = 4, exports.SectionEntityParser = tR, exports.ShadePlotMode = ou, exports.ShadePlotResolution = om, exports.ShadowMode = rx, exports.ShadowType = rl, exports.ShapeEntityParser = tG, exports.ShapeEntityParserSnippets = tU, exports.SmoothType = tC, exports.Solid3DEntityParser = tK, exports.SolidEntityParser = tY, exports.SpatialFilterSnippets = nV, exports.SplineEdgeSnippets = aE, exports.SplineEntityParser = tq, exports.SplineFlag = tQ, exports.SunEntityParser = t2, exports.SunEntityParserSnippets = t1, exports.TESSELLATION_ANGLE = eO, exports.TableEntryDependencyFlag = ob, exports.TextEntityParser = rW, exports.TextEntityParserSnippets = rj, exports.TextGenerationFlag = rV, exports.TextHorizontalAlign = rB, exports.TextVerticalAlign = rU, exports.ToBoolean = rn, exports.ToleranceEntityParser = t7, exports.Trim = ro, exports.UCSPerViewport = e1, exports.UcsTableEntryParserSnippets = nS, exports.UndeterminedBlockColor = -1, exports.VertexFlag = t9, exports.VertexParser = ty, exports.ViewFlag = oE, exports.ViewMode = ox, exports.ViewTableParserSnippets = nA, exports.ViewportParser = t6, exports.ViewportStatusFlag = eQ, exports.WipeoutEntityParser = na, exports.XDataParserSnippets = ru, exports.XLineEntityParser = ns, exports.XRecordDXFObjectSnippet = of, exports.asciiDxfToLines = or, exports.binaryDxfToLines = n7, exports.classify = rZ, exports.createLongStringSnippet = rI, exports.createParser = e8, exports.default = oo, exports.disableSelectiveLog = function() {
        oA = false;
      }, exports.dxfInputToLines = oa, exports.enableSelectiveLog = function() {
        oA = true;
      }, exports.ensureHandle = nc, exports.ensurePoint3D = rJ, exports.generateIntegers = r$, exports.getAcadColor = function(e10) {
        return os[e10];
      }, exports.getObjectByPath = re, exports.isBinaryDxf = n4, exports.isBinaryDxfText = n3, exports.isMatched = e9, exports.parseAppIdTableEntry = nb, exports.parseBlock = n_, exports.parseBlockRecordTable = nx, exports.parseBlocks = nM, exports.parseBoundaryPathData = aI, exports.parseDimStyle = ng, exports.parseDxfClass = ri, exports.parseDxfClasses = rd, exports.parseEntities = nl, exports.parseExtensions = rp, exports.parseGroupValue = nm, exports.parseHeader = nf, exports.parseLTypeTable = nD, exports.parseLayerTable = nI, exports.parseObjects = nZ, exports.parsePatternData = aT, exports.parsePoint = e5, exports.parseStyleTable = nT, exports.parseTables = nv, exports.parseUcsTableEntry = nO, exports.parseVPortTable = nL, exports.parseViewTableEntry = nC, exports.parseXData = rf, exports.selectiveLog = function(e10, r10 = "log") {
        oA && console[r10](e10);
      }, exports.skipEmbeddedObject = rq;
    }
  });

  // ../src/cadnorm.js
  var require_cadnorm = __commonJS({
    "../src/cadnorm.js"(exports, module) {
      "use strict";
      var D2R = Math.PI / 180;
      var LW_IDX = [0, 5, 9, 13, 15, 18, 20, 25, 30, 35, 40, 50, 53, 60, 70, 80, 90, 100, 106, 120, 140, 158, 200, 211];
      var lwDwg = (v) => v == null ? -1 : v >= 0 && v <= 23 ? LW_IDX[v] : v === 29 ? -1 : v === 30 ? -2 : v === 31 ? -3 : v > 31 ? v : -1;
      var P = (p) => p ? [+p.x || 0, +p.y || 0] : null;
      var uDec = (s) => String(s || "").replace(/\\U\+([0-9A-Fa-f]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
      function splinePts(e) {
        const cp = e.controlPoints || [], kn = e.knots || e.knotValues || [], deg = e.degree || 3;
        const fit = e.fitPoints || [];
        if (cp.length >= 2 && kn.length === cp.length + deg + 1) {
          const w = cp.map((p) => p.weight ?? p.w ?? 1), n = Math.max(24, cp.length * 10), out = [];
          const t0 = kn[deg], t1 = kn[kn.length - deg - 1];
          for (let i = 0; i <= n; i++) {
            const t = t0 + (t1 - t0) * i / n;
            let k = deg;
            while (k < kn.length - deg - 2 && t >= kn[k + 1]) k++;
            const d = [];
            for (let j = 0; j <= deg; j++) {
              const c = cp[k - deg + j], ww = w[k - deg + j];
              d.push([c.x * ww, c.y * ww, ww]);
            }
            for (let r = 1; r <= deg; r++) for (let j = deg; j >= r; j--) {
              const ii = k - deg + j, den = kn[ii + deg - r + 1] - kn[ii], a = den ? (t - kn[ii]) / den : 0;
              d[j] = [(1 - a) * d[j - 1][0] + a * d[j][0], (1 - a) * d[j - 1][1] + a * d[j][1], (1 - a) * d[j - 1][2] + a * d[j][2]];
            }
            out.push([d[deg][0] / d[deg][2], d[deg][1] / d[deg][2]]);
          }
          return out;
        }
        if (fit.length >= 2) return fit.map(P);
        if (cp.length >= 2) return cp.map(P);
        return null;
      }
      function hatchLoops(paths, deg) {
        const loops = [];
        (paths || []).forEach((bp) => {
          const pts = [];
          if (bp.vertices && bp.vertices.length) {
            const V = bp.vertices, N = V.length, closed = true;
            for (let i = 0; i < N; i++) {
              const a = V[i], b = V[(i + 1) % N];
              pts.push([a.x, a.y]);
              if (a.bulge && (closed || i < N - 1)) bulgeInto(pts, a.x, a.y, b.x, b.y, a.bulge);
            }
          } else (bp.edges || []).forEach((ed) => {
            const t = ed.type;
            if (t === 1) {
              pts.push([ed.start.x, ed.start.y], [ed.end.x, ed.end.y]);
            } else if (t === 2) {
              let a0 = ed.startAngle * (deg ? D2R : 1), a1 = ed.endAngle * (deg ? D2R : 1);
              const ccw = ed.isCCW !== false && ed.isCCW !== 0;
              if (!ccw) {
                a0 = -a0;
                a1 = -a1;
              }
              let sw = a1 - a0;
              if (ccw) {
                while (sw <= 0) sw += 2 * Math.PI;
              } else {
                while (sw >= 0) sw -= 2 * Math.PI;
              }
              const n = Math.max(6, Math.ceil(Math.abs(sw) / (Math.PI / 36)));
              for (let k = 0; k <= n; k++) {
                const a = a0 + sw * k / n;
                pts.push([ed.center.x + ed.radius * Math.cos(a), ed.center.y + ed.radius * Math.sin(a)]);
              }
            } else if (t === 3) {
              const c = ed.center, M = ed.end || ed.majorAxisEndPoint, Lm = Math.hypot(M.x, M.y), r = Lm ? ed.lengthOfMinorAxis || ed.minorAxisRatio || 1 : 1;
              const ratio = r > 1.0001 ? r / Lm : r;
              let a0 = ed.startAngle * (deg ? D2R : 1), a1 = ed.endAngle * (deg ? D2R : 1);
              const ccw = ed.isCCW !== false && ed.isCCW !== 0;
              if (!ccw) {
                a0 = -a0;
                a1 = -a1;
              }
              let sw = a1 - a0;
              if (ccw) {
                while (sw <= 0) sw += 2 * Math.PI;
              } else {
                while (sw >= 0) sw -= 2 * Math.PI;
              }
              const n = Math.max(8, Math.ceil(Math.abs(sw) / (Math.PI / 36)));
              for (let k = 0; k <= n; k++) {
                const a = a0 + sw * k / n;
                pts.push([c.x + M.x * Math.cos(a) - ratio * M.y * Math.sin(a), c.y + M.y * Math.cos(a) + ratio * M.x * Math.sin(a)]);
              }
            } else if (t === 4) {
              const s = splinePts({ controlPoints: ed.controlPoints, knots: ed.knots, degree: ed.degree, fitPoints: ed.fitDatum || ed.fitPoints });
              if (s) pts.push(...s);
            }
          });
          if (pts.length > 2) loops.push(pts);
        });
        return loops;
      }
      function bulgeInto(out, x1, y1, x2, y2, b) {
        const th = 4 * Math.atan(b), dx = x2 - x1, dy = y2 - y1, c = Math.hypot(dx, dy);
        if (!c) return;
        const r = c / (2 * Math.sin(th / 2)), h = r * Math.cos(th / 2);
        const cx = (x1 + x2) / 2 - dy / c * h, cy = (y1 + y2) / 2 + dx / c * h, a1 = Math.atan2(y1 - cy, x1 - cx), R = Math.abs(r);
        const n = Math.max(2, Math.ceil(Math.abs(th) / (Math.PI / 36)));
        for (let k = 1; k < n; k++) {
          const a = a1 + th * k / n;
          out.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
        }
      }
      function normEntity(e, src) {
        const dxf = src === "dxf", deg = dxf;
        const t = e.type;
        const c = {
          layer: e.layer || "0",
          ci: e.colorIndex ?? (dxf ? 256 : 256),
          tc: e.color != null && e.color !== "" && typeof e.color === "number" && (dxf || e.colorIndex !== 256 && e.colorIndex !== 0) ? e.color : null,
          lt: e.lineType || e.lineTypeName || "",
          lw: dxf ? e.lineweight ?? -1 : lwDwg(e.lineweight),
          lts: e.lineTypeScale ?? 1,
          ez: e.extrusionDirection && e.extrusionDirection.z < 0 ? -1 : 1
        };
        if (e.isVisible === false) return null;
        const o = (k, extra) => Object.assign({ k }, c, extra);
        switch (t) {
          case "LINE":
            return o("L", { a: P(e.startPoint || e.vertices && e.vertices[0]), b: P(e.endPoint || e.vertices && e.vertices[1]) });
          case "LWPOLYLINE":
          case "POLYLINE":
          case "POLYLINE2D":
          case "POLYLINE3D": {
            if (e.flag & (16 | 64)) return null;
            const V = (e.vertices || []).filter((v) => !(v.flag & 128) && !(v.flag & 16));
            if (V.length < 2) return null;
            return o("P", { v: V.map((v) => [v.x, v.y, v.bulge || 0]), closed: !!(e.flag & 1) || !!e.shape, w: +e.constantWidth || 0 });
          }
          case "CIRCLE":
            return o("C", { c: P(e.center), r: e.radius });
          case "ARC":
            return o("A", { c: P(e.center), r: e.radius, a0: e.startAngle * (deg ? D2R : 1), a1: e.endAngle * (deg ? D2R : 1) });
          case "ELLIPSE":
            return o("E", { c: P(e.center), m: P(e.majorAxisEndPoint), ratio: e.axisRatio || 1, a0: e.startAngle || 0, a1: e.endAngle ?? 2 * Math.PI });
          case "SPLINE": {
            const s = splinePts(e);
            return s ? o("P", { v: s.map((p) => [p[0], p[1], 0]), closed: false, w: 0 }) : null;
          }
          case "POINT":
            return o("PT", { p: P(e.position || e.point) });
          case "SOLID":
          case "TRACE": {
            const q = e.points || [e.corner1, e.corner2, e.corner3, e.corner4].filter(Boolean);
            if (q.length < 3) return null;
            const pp = q.map(P);
            return o("F", { p: pp.length === 4 ? [pp[0], pp[1], pp[3], pp[2]] : pp });
          }
          case "3DFACE": {
            const q = e.vertices || [e.corner1, e.corner2, e.corner3, e.corner4].filter(Boolean);
            return q.length >= 3 ? o("P", { v: q.map((p) => [p.x, p.y, 0]), closed: true, w: 0 }) : null;
          }
          case "TEXT":
          case "ATTRIB": {
            const x = t === "ATTRIB" && e.text && typeof e.text === "object" ? Object.assign({}, e, e.text) : e;
            if (x.attributeFlag & 1) return null;
            const s = uDec(typeof x.text === "string" ? x.text : "");
            if (!s.trim()) return null;
            return o("T", {
              p: P(x.startPoint || x.insertionPoint),
              p2: P(x.endPoint || x.alignmentPoint),
              h: x.textHeight || x.height || 2.5,
              rot: (x.rotation || 0) * (deg ? D2R : 1),
              wf: x.xScale || x.scale || 0,
              obl: (x.obliqueAngle || 0) * (deg ? D2R : 1),
              s,
              style: x.styleName || x.textStyle || "STANDARD",
              ha: x.halign ?? x.horizontalJustification ?? 0,
              va: x.valign ?? x.verticalJustification ?? 0,
              mir: x.generationFlag || x.textGenerationFlag || 0
            });
          }
          case "MTEXT": {
            const dir = e.xAxisDirection || e.direction;
            const rot = dir && (dir.x || dir.y) ? Math.atan2(dir.y, dir.x) : e.rotation || 0;
            return o("M", {
              p: P(e.insertionPoint || e.position),
              h: e.textHeight || e.height || 2.5,
              rot,
              w: e.rectWidth || e.width || 0,
              s: uDec(e.text || ""),
              style: e.styleName || e.textStyle || "STANDARD",
              att: e.attachmentPoint || 1,
              ls: e.lineSpacing || e.lineSpacingFactor || 1
            });
          }
          case "INSERT":
            return o("I", {
              name: e.name,
              p: P(e.insertionPoint || e.position),
              sx: e.xScale ?? 1,
              sy: e.yScale ?? 1,
              rot: (e.rotation || 0) * (deg ? D2R : 1),
              cols: e.columnCount || 1,
              rows: e.rowCount || 1,
              cs: e.columnSpacing || 0,
              rs: e.rowSpacing || 0
            });
          case "DIMENSION":
          case "ARC_DIMENSION":
          case "LARGE_RADIAL_DIMENSION":
            return e.name || e.block ? o("I", { name: e.name || e.block, p: [0, 0], sx: 1, sy: 1, rot: 0, cols: 1, rows: 1, cs: 0, rs: 0, dim: true }) : null;
          case "ACAD_TABLE":
            return o("I", { name: e.name || e.blockName || null, brh: e.blockRecordHandle || null, p: [0, 0], sx: 1, sy: 1, rot: 0, cols: 1, rows: 1, cs: 0, rs: 0 });
          case "LEADER": {
            const V = e.vertices || [];
            return V.length >= 2 ? o("P", { v: V.map((v) => [v.x, v.y, 0]), closed: false, w: 0 }) : null;
          }
          case "HATCH": {
            const loops = hatchLoops(e.boundaryPaths, deg);
            if (!loops.length) return null;
            const lines = (e.definitionLines || []).map((d) => ({ ang: (d.angle || 0) * (deg ? D2R : 1), base: P(d.base), off: P(d.offset), dash: (d.dashLengths || d.dashes || []).map(Number) }));
            return o("H", { loops, solid: !!e.solidFill, lines, name: e.patternName || "" });
          }
          default:
            return null;
        }
      }
      function normalize2(db, src) {
        const dxf = src === "dxf";
        let bad = 0;
        const NE = (x) => {
          try {
            return normEntity(x, src);
          } catch (e) {
            bad++;
            return null;
          }
        };
        const H = db.header || {}, hv = (k) => H[k] ?? H["$" + k];
        const T = db.tables || {}, entries = (k) => T[k] && T[k].entries || [];
        const model = { src, ins: hv("INSUNITS") ?? 0, ltscale: hv("LTSCALE") || 1, layers: {}, ltypes: {}, styles: {}, blocks: {}, entities: [] };
        entries("LAYER").forEach((L) => {
          if (!L || !L.name) return;
          model.layers[L.name] = {
            ci: Math.abs(L.colorIndex ?? 7) || 7,
            tc: dxf && typeof L.color === "number" && L.trueColor ? L.color : null,
            lt: L.lineType || L.lineTypeName || "Continuous",
            lw: dxf ? L.lineweight ?? -3 : lwDwg(L.lineweight),
            off: !!L.off || L.colorIndex != null && L.colorIndex < 0 || !!L.frozen || !!((L.standardFlag || 0) & 1)
          };
        });
        entries("LTYPE").forEach((L) => {
          if (!L || !L.name) return;
          const pat = (L.pattern || []).map((p) => +p.elementLength || 0);
          if (pat.length) model.ltypes[L.name.toUpperCase()] = pat;
        });
        entries("STYLE").forEach((S) => {
          if (S.name) model.styles[S.name.toUpperCase()] = { font: S.font || S.primaryFontFile || "", big: S.bigFont || "", wf: S.widthFactor || 1, obl: (S.obliqueAngle || 0) * (dxf ? D2R : 1), fh: S.fixedTextHeight || 0 };
        });
        const brs = entries("BLOCK_RECORD");
        const msHandle = (brs.find((b) => /^\*model_space$/i.test(b.name)) || {}).handle;
        const brByHandle = {};
        if (dxf) {
          Object.entries(db.blocks || {}).forEach(([name, b]) => {
            if (/^\*(model|paper)_space/i.test(name)) return;
            model.blocks[name] = { b: P(b.position || b.basePoint) || [0, 0], e: (b.entities || []).map(NE).filter(Boolean) };
          });
          brs.forEach((b) => {
            brByHandle[b.handle] = b.name;
          });
        } else {
          brs.forEach((b) => {
            brByHandle[b.handle] = b.name;
            if (/^\*(model|paper)_space/i.test(b.name)) return;
            model.blocks[b.name] = { b: P(b.basePoint) || [0, 0], e: (b.entities || []).map(NE).filter(Boolean) };
          });
        }
        (db.entities || []).forEach((x) => {
          if (msHandle && x.ownerBlockRecordSoftId && x.ownerBlockRecordSoftId !== msHandle) return;
          if (x.inPaperSpace || x.paperSpace) return;
          const n = NE(x);
          if (!n) return;
          if (n.k === "I" && !n.name && n.brh) n.name = brByHandle[n.brh];
          model.entities.push(n);
        });
        Object.values(model.blocks).forEach((b) => b.e.forEach((n) => {
          if (n.k === "I" && !n.name && n.brh) n.name = brByHandle[n.brh];
        }));
        model.badEnts = bad;
        return model;
      }
      async function parseDWG2(buf, libDir) {
        const { pathToFileURL } = __require("url");
        const m = await import(pathToFileURL(__require("path").join(libDir, "dist", "libredwg-web.js")).href);
        const lib = await m.LibreDwg.create(__require("path").join(libDir, "wasm") + __require("path").sep);
        const dwg = lib.dwg_read_data(new Uint8Array(buf), m.Dwg_File_Type.DWG);
        if (!dwg) throw new Error("libredwg kh\xF4ng \u0111\u1ECDc \u0111\u01B0\u1EE3c file");
        const db = lib.convert(dwg);
        try {
          lib.dwg_free(dwg);
        } catch (e) {
        }
        return normalize2(db, "dwg");
      }
      function decodeDxf2(buf) {
        const head = buf.slice(0, 2e4).toString("latin1");
        const ver = (head.match(/\$ACADVER\s*\r?\n\s*1\s*\r?\n\s*(AC\d+)/) || [])[1] || "";
        const cp = (head.match(/\$DWGCODEPAGE\s*\r?\n\s*3\s*\r?\n\s*(\S+)/) || [])[1] || "";
        if (ver >= "AC1021") return buf.toString("utf8");
        const m = cp.match(/ANSI_(\d+)/i);
        try {
          return new TextDecoder("windows-" + (m ? m[1] : "1252")).decode(buf);
        } catch (e) {
          return buf.toString("latin1");
        }
      }
      function parseDXF2(text) {
        const { DxfParser: DxfParser2 } = require_bundle();
        return normalize2(new DxfParser2({ thumbnailImageFormat: "hex" }).parseSync(text), "dxf");
      }
      module.exports = { parseDWG: parseDWG2, parseDXF: parseDXF2, decodeDxf: decodeDxf2, normalize: normalize2 };
    }
  });

  // node_modules/dxf-json/dist/cjs/bundle.cjs
  var require_bundle2 = __commonJS({
    "node_modules/dxf-json/dist/cjs/bundle.cjs"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      var e;
      var r;
      var a;
      var t;
      var n;
      var o;
      var s;
      var i;
      var c;
      var d;
      var l;
      var p;
      var u;
      var m;
      var f;
      var h;
      var E;
      var b;
      var x;
      var g;
      var I;
      var y;
      var D;
      var T;
      var S;
      var O;
      var A;
      var C;
      var L;
      var N;
      var P;
      var v;
      var M;
      var _;
      var F;
      var k;
      var w;
      var R;
      var V;
      var B;
      var U;
      var G;
      var H;
      var j;
      var W;
      var Y;
      var X;
      var z;
      var K;
      var Z;
      var $;
      var J;
      var q;
      var Q;
      var ee;
      var er;
      var ea;
      var et;
      var en;
      var eo;
      var es;
      var ei;
      var ec;
      var ed;
      var el;
      var ep;
      var eu;
      var em;
      var ef;
      var eh;
      var eE;
      var eb;
      var ex;
      var eg;
      var eI;
      var ey;
      var eD;
      var eT = ((e = {})[e.None = 0] = "None", e[e.Anonymous = 1] = "Anonymous", e[e.NonConstant = 2] = "NonConstant", e[e.Xref = 4] = "Xref", e[e.XrefOverlay = 8] = "XrefOverlay", e[e.ExternallyDependent = 16] = "ExternallyDependent", e[e.ResolvedOrDependent = 32] = "ResolvedOrDependent", e[e.ReferencedXref = 64] = "ReferencedXref", e);
      var eS = ((r = {})[r.BYBLOCK = 0] = "BYBLOCK", r[r.BYLAYER = 256] = "BYLAYER", r);
      var eO = Math.PI / 24;
      var eA = ((a = {})[a.Rotated = 0] = "Rotated", a[a.Aligned = 1] = "Aligned", a[a.Angular = 2] = "Angular", a[a.Diameter = 3] = "Diameter", a[a.Radius = 4] = "Radius", a[a.Angular3Point = 5] = "Angular3Point", a[a.Ordinate = 6] = "Ordinate", a[a.ReferenceIsExclusive = 32] = "ReferenceIsExclusive", a[a.IsOrdinateXTypeFlag = 64] = "IsOrdinateXTypeFlag", a[a.IsCustomTextPositionFlag = 128] = "IsCustomTextPositionFlag", a);
      var eC = ((t = {})[t.TopLeft = 1] = "TopLeft", t[t.TopCenter = 2] = "TopCenter", t[t.TopRight = 3] = "TopRight", t[t.MiddleLeft = 4] = "MiddleLeft", t[t.MiddleCenter = 5] = "MiddleCenter", t[t.MiddleRight = 6] = "MiddleRight", t[t.BottomLeft = 7] = "BottomLeft", t[t.BottomCenter = 8] = "BottomCenter", t[t.BottomRight = 9] = "BottomRight", t);
      var eL = ((n = {})[n.AtLeast = 1] = "AtLeast", n[n.Exact = 2] = "Exact", n);
      var eN = ((o = {})[o.Center = 0] = "Center", o[o.Above = 1] = "Above", o[o.Outside = 2] = "Outside", o[o.JIS = 3] = "JIS", o[o.Below = 4] = "Below", o);
      var eP = ((s = {})[s.WithDimension = 0] = "WithDimension", s[s.AddLeader = 1] = "AddLeader", s[s.Independent = 2] = "Independent", s);
      var ev = ((i = {})[i.BothOutside = 0] = "BothOutside", i[i.ArrowFirst = 1] = "ArrowFirst", i[i.TextFirst = 2] = "TextFirst", i[i.Auto = 3] = "Auto", i);
      var eM = ((c = {})[c.Feet = 0] = "Feet", c[c.None = 1] = "None", c[c.Inch = 2] = "Inch", c[c.FeetAndInch = 3] = "FeetAndInch", c[c.Leading = 4] = "Leading", c[c.Trailing = 8] = "Trailing", c[c.LeadingAndTrailing = 12] = "LeadingAndTrailing", c);
      var e_ = ((d = {})[d.None = 0] = "None", d[d.Leading = 1] = "Leading", d[d.Trailing = 2] = "Trailing", d[d.LeadingAndTrailing = 3] = "LeadingAndTrailing", d);
      var eF = ((l = {})[l.Center = 0] = "Center", l[l.First = 1] = "First", l[l.Second = 2] = "Second", l[l.OverFirst = 3] = "OverFirst", l[l.OverSecond = 4] = "OverSecond", l);
      var ek = ((p = {})[p.Bottom = 0] = "Bottom", p[p.Center = 1] = "Center", p[p.Top = 2] = "Top", p);
      var ew = ((u = {})[u.None = 0] = "None", u[u.UseDrawingBackground = 1] = "UseDrawingBackground", u[u.Custom = 2] = "Custom", u);
      var eR = ((m = {})[m.Horizontal = 0] = "Horizontal", m[m.Diagonal = 1] = "Diagonal", m[m.NotStacked = 2] = "NotStacked", m);
      var eV = ((f = {})[f.Scientific = 1] = "Scientific", f[f.Decimal = 2] = "Decimal", f[f.Engineering = 3] = "Engineering", f[f.Architectural = 4] = "Architectural", f[f.Fractional = 5] = "Fractional", f[f.WindowDesktop = 6] = "WindowDesktop", f);
      var eB = ((h = {})[h.Decimal = 0] = "Decimal", h[h.DegreesMinutesSecond = 1] = "DegreesMinutesSecond", h[h.Gradian = 2] = "Gradian", h[h.Radian = 3] = "Radian", h);
      var eU = ((E = {})[E.PatternFill = 0] = "PatternFill", E[E.SolidFill = 1] = "SolidFill", E);
      var eG = ((b = {})[b.NonAssociative = 0] = "NonAssociative", b[b.Associative = 1] = "Associative", b);
      var eH = ((x = {})[x.Normal = 0] = "Normal", x[x.Outer = 1] = "Outer", x[x.Ignore = 2] = "Ignore", x);
      var ej = ((g = {})[g.UserDefined = 0] = "UserDefined", g[g.Predefined = 1] = "Predefined", g[g.Custom = 2] = "Custom", g);
      var eW = ((I = {})[I.NotAnnotated = 0] = "NotAnnotated", I[I.Annotated = 1] = "Annotated", I);
      var eY = ((y = {})[y.Solid = 0] = "Solid", y[y.Gradient = 1] = "Gradient", y);
      var eX = ((D = {})[D.TwoColor = 0] = "TwoColor", D[D.OneColor = 1] = "OneColor", D);
      var ez = ((T = {})[T.Default = 0] = "Default", T[T.External = 1] = "External", T[T.Polyline = 2] = "Polyline", T[T.Derived = 4] = "Derived", T[T.Textbox = 8] = "Textbox", T[T.Outermost = 16] = "Outermost", T);
      var eK = ((S = {})[S.Line = 1] = "Line", S[S.Circular = 2] = "Circular", S[S.Elliptic = 3] = "Elliptic", S[S.Spline = 4] = "Spline", S);
      var eZ = ((O = {})[O.Off = 0] = "Off", O[O.Solid = 1] = "Solid", O[O.Dashed = 2] = "Dashed", O[O.Dotted = 3] = "Dotted", O[O.ShotDash = 4] = "ShotDash", O[O.MediumDash = 5] = "MediumDash", O[O.LongDash = 6] = "LongDash", O[O.DoubleShortDash = 7] = "DoubleShortDash", O[O.DoubleMediumDash = 8] = "DoubleMediumDash", O[O.DoubleLongDash = 9] = "DoubleLongDash", O[O.DoubleMediumLongDash = 10] = "DoubleMediumLongDash", O[O.SparseDot = 11] = "SparseDot", O);
      var e$ = { DRAGVS: "NULL", INTERFERECOLOR: 1, INTERFEREOBJVS: "Conceptual", INTERFEREVPVS: "3d Wireframe", OBSLTYPE: eZ.Off, SHADEDIF: 70 };
      var eJ = ((A = {})[A.Standard = -3] = "Standard", A[A.ByLayer = -2] = "ByLayer", A[A.ByBlock = -1] = "ByBlock", A);
      var eq = ((C = {})[C.English = 0] = "English", C[C.Metric = 1] = "Metric", C);
      var eQ = ((L = {})[L.PERSPECTIVE_MODE = 1] = "PERSPECTIVE_MODE", L[L.FRONT_CLIPPING = 2] = "FRONT_CLIPPING", L[L.BACK_CLIPPING = 4] = "BACK_CLIPPING", L[L.UCS_FOLLOW = 8] = "UCS_FOLLOW", L[L.FRONT_CLIP_NOT_AT_EYE = 16] = "FRONT_CLIP_NOT_AT_EYE", L[L.UCS_ICON_VISIBILITY = 32] = "UCS_ICON_VISIBILITY", L[L.UCS_ICON_AT_ORIGIN = 64] = "UCS_ICON_AT_ORIGIN", L[L.FAST_ZOOM = 128] = "FAST_ZOOM", L[L.SNAP_MODE = 256] = "SNAP_MODE", L[L.GRID_MODE = 512] = "GRID_MODE", L[L.ISOMETRIC_SNAP_STYLE = 1024] = "ISOMETRIC_SNAP_STYLE", L[L.HIDE_PLOT_MODE = 2048] = "HIDE_PLOT_MODE", L[L.K_ISO_PAIR_TOP = 4096] = "K_ISO_PAIR_TOP", L[L.K_ISO_PAIR_RIGHT = 8192] = "K_ISO_PAIR_RIGHT", L[L.VIEWPORT_ZOOM_LOCKING = 16384] = "VIEWPORT_ZOOM_LOCKING", L[L.UNUSED = 32768] = "UNUSED", L[L.NON_RECTANGULAR_CLIPPING = 65536] = "NON_RECTANGULAR_CLIPPING", L[L.VIEWPORT_OFF = 131072] = "VIEWPORT_OFF", L[L.GRID_BEYOND_DRAWING_LIMITS = 262144] = "GRID_BEYOND_DRAWING_LIMITS", L[L.ADAPTIVE_GRID_DISPLAY = 524288] = "ADAPTIVE_GRID_DISPLAY", L[L.SUBDIVISION_BELOW_SPACING = 1048576] = "SUBDIVISION_BELOW_SPACING", L[L.GRID_FOLLOWS_WORKPLANE = 2097152] = "GRID_FOLLOWS_WORKPLANE", L);
      var e0 = ((N = {})[N.OPTIMIZED_2D = 0] = "OPTIMIZED_2D", N[N.WIREFRAME = 1] = "WIREFRAME", N[N.HIDDEN_LINE = 2] = "HIDDEN_LINE", N[N.FLAT_SHADED = 3] = "FLAT_SHADED", N[N.GOURAUD_SHADED = 4] = "GOURAUD_SHADED", N[N.FLAT_SHADED_WITH_WIREFRAME = 5] = "FLAT_SHADED_WITH_WIREFRAME", N[N.GOURAUD_SHADED_WITH_WIREFRAME = 6] = "GOURAUD_SHADED_WITH_WIREFRAME", N);
      var e1 = ((P = {})[P.UCS_UNCHANGED = 0] = "UCS_UNCHANGED", P[P.HAS_OWN_UCS = 1] = "HAS_OWN_UCS", P);
      var e2 = ((v = {})[v.NON_ORTHOGRAPHIC = 0] = "NON_ORTHOGRAPHIC", v[v.TOP = 1] = "TOP", v[v.BOTTOM = 2] = "BOTTOM", v[v.FRONT = 3] = "FRONT", v[v.BACK = 4] = "BACK", v[v.LEFT = 5] = "LEFT", v[v.RIGHT = 6] = "RIGHT", v);
      var e4 = ((M = {})[M.ONE_DISTANT_LIGHT = 0] = "ONE_DISTANT_LIGHT", M[M.TWO_DISTANT_LIGHTS = 1] = "TWO_DISTANT_LIGHTS", M);
      var e3 = ((_ = {})[_.ByLayer = 0] = "ByLayer", _[_.ByBlock = 1] = "ByBlock", _[_.ByDictionaryDefault = 2] = "ByDictionaryDefault", _[_.ByObject = 3] = "ByObject", _);
      var e7 = ((F = {})[F.NotAllowed = 0] = "NotAllowed", F[F.AllowErase = 1] = "AllowErase", F[F.AllowTransform = 2] = "AllowTransform", F[F.AllowChangeColor = 4] = "AllowChangeColor", F[F.AllowChangeLayer = 8] = "AllowChangeLayer", F[F.AllowChangeLinetype = 16] = "AllowChangeLinetype", F[F.AllowChangeLinetypeScale = 32] = "AllowChangeLinetypeScale", F[F.AllowChangeVisibility = 64] = "AllowChangeVisibility", F[F.AllowClone = 128] = "AllowClone", F[F.AllowChangeLineweight = 256] = "AllowChangeLineweight", F[F.AllowChangePlotStyleName = 512] = "AllowChangePlotStyleName", F[F.AllowAllExceptClone = 895] = "AllowAllExceptClone", F[F.AllowAll = 1023] = "AllowAll", F[F.DisableProxyWarning = 1024] = "DisableProxyWarning", F[F.R13FormatProxy = 32768] = "R13FormatProxy", F);
      function e9(e10, r10, a10) {
        return e10.code === r10 && (null == a10 || e10.value === a10);
      }
      function e5(e10) {
        let r10 = {};
        e10.rewind();
        let a10 = e10.next(), t10 = a10.code;
        if (r10.x = a10.value, (a10 = e10.next()).code !== t10 + 10) throw Error("Expected code for point value to be 20 but got " + a10.code + ".");
        return (r10.y = a10.value, (a10 = e10.next()).code !== t10 + 20) ? e10.rewind() : r10.z = a10.value, r10;
      }
      var e6 = /* @__PURE__ */ Symbol();
      function e8(e10, r10) {
        return (a10, t10, n10) => {
          let o2 = (function(e11, r11 = false) {
            return e11.reduce((e12, a11) => {
              a11.pushContext && e12.push({});
              let t11 = e12[e12.length - 1];
              for (let e13 of "number" == typeof a11.code ? [a11.code] : a11.code) {
                let n11 = t11[e13] ?? (t11[e13] = []);
                a11.isMultiple && n11.length && r11 && console.warn(`Snippet ${n11[n11.length - 1].name} for code(${e13}) is shadowed by ${a11.name}`), n11.push(a11);
              }
              return e12;
            }, [{}]);
          })(e10, t10.debug), s2 = false, i2 = o2.length - 1;
          for (; !e9(a10, 0, "EOF"); ) {
            let e11 = (function(e12, r12, a11) {
              return e12.find((e13, t11) => t11 >= a11 && e13[r12]?.length);
            })(o2, a10.code, i2), r11 = e11?.[a10.code], c2 = r11?.[r11.length - 1];
            if (!e11 || !c2) {
              t10.rewind();
              break;
            }
            c2.isMultiple || e11[a10.code].pop();
            let { name: d2, parser: l2, isMultiple: p2, isReducible: u2 } = c2, m2 = l2?.(a10, t10, n10);
            if (m2 === e6) {
              t10.rewind();
              break;
            }
            if (d2) {
              let [e12, r12] = re(n10, d2);
              p2 && !u2 ? (e12.hasOwnProperty(r12) || (e12[r12] = []), e12[r12].push(m2)) : e12[r12] = m2;
            }
            c2.pushContext && (i2 -= 1), s2 = true, a10 = t10.next();
          }
          if (r10) for (let e11 in r10) n10.hasOwnProperty(e11) || (n10[e11] = (function e12(r11) {
            return null === r11 || "object" != typeof r11 ? r11 : Array.isArray(r11) ? r11.map(e12) : Object.fromEntries(Object.entries(r11).map(([r12, a11]) => [r12, e12(a11)]));
          })(r10[e11]));
          return s2;
        };
      }
      function re(e10, r10) {
        let a10 = r10.split(".");
        if (!a10.length) throw Error("[parserGenerator::getObjectByPath] Invalid empty path");
        let t10 = e10;
        for (let e11 = 0; e11 < a10.length - 1; ++e11) {
          let r11 = rr(a10[e11]), n10 = rr(a10[e11 + 1]);
          Object.prototype.hasOwnProperty.call(t10, r11) || ("number" == typeof n10 ? t10[r11] = [] : t10[r11] = {}), t10 = t10[r11];
        }
        return [t10, rr(a10[a10.length - 1])];
      }
      function rr(e10) {
        let r10 = Number.parseInt(e10);
        return Number.isNaN(r10) ? e10 : r10;
      }
      function ra({ value: e10 }) {
        return e10;
      }
      function rt(e10, r10) {
        return e5(r10);
      }
      function rn({ value: e10 }) {
        return !!e10;
      }
      function ro({ value: e10 }) {
        return e10.trim();
      }
      var rs = [{ code: 281, name: "isEntity", parser: rn }, { code: 280, name: "wasProxy", parser: rn }, { code: 91, name: "instanceCount", parser: ra }, { code: 90, name: "proxyFlag", parser: ra }, { code: 3, name: "appName", parser: ra }, { code: 2, name: "cppClassName", parser: ra }, { code: 1, name: "name", parser: ra }];
      var ri = e8(rs);
      var rc = [{ code: 0, name: "classes", isMultiple: true, parser(e10, r10) {
        if ("CLASS" !== e10.value) return e6;
        e10 = r10.next();
        let a10 = {};
        return ri(e10, r10, a10), a10;
      } }];
      var rd = e8(rc);
      var rl = ((k = {})[k.RayTrace = 0] = "RayTrace", k[k.ShadowMap = 1] = "ShadowMap", k);
      function rp(e10, r10, a10) {
        for (; e9(e10, 102); ) {
          var t10;
          let n10 = e10.value;
          if (e10 = r10.next(), !n10.startsWith("{")) {
            r10.debug && console.warn(`Invalid application group, expected to start with "{" but received: ${n10}`), (function(e11, r11) {
              for (; !e9(e11, 102) && !e9(e11, 0, "EOF"); ) e11 = r11.next();
            })(e10, r10), e10 = r10.next();
            continue;
          }
          let o2 = n10.slice(1).trim();
          a10.extensions ?? (a10.extensions = {}), (t10 = a10.extensions)[o2] ?? (t10[o2] = []), (function(e11, r11, a11) {
            for (; !e9(e11, 102, "}") && !e9(e11, 0, "EOF"); ) a11.push(e11), e11 = r11.next();
          })(e10, r10, a10.extensions[o2]), e10 = r10.next();
        }
        r10.rewind();
      }
      var ru = [{ code: 1001, name: "xdata", isMultiple: true, parser: rf }];
      var rm = /* @__PURE__ */ new Set([1010, 1011, 1012, 1013]);
      function rf(e10, r10) {
        if (!e9(e10, 1001)) throw Error("XData must starts with code 1001");
        let a10 = { appName: e10.value, value: [] };
        e10 = r10.next();
        let t10 = [a10.value];
        for (; !e9(e10, 0, "EOF") && !e9(e10, 1001) && e10.code >= 1e3; ) {
          let a11 = t10[t10.length - 1];
          if (1002 === e10.code) {
            "{" === e10.value ? t10.push([]) : (t10.pop(), t10[t10.length - 1]?.push(a11)), e10 = r10.next();
            continue;
          }
          rm.has(e10.code) ? a11.push(e5(r10)) : a11.push(e10.value), e10 = r10.next();
        }
        return r10.rewind(), a10;
      }
      var rh = class {
        parseEntity(e10, r10) {
          let a10 = {}, t10 = "none", n10 = false;
          for (; !e9(r10, 0, "EOF"); ) {
            switch (r10.code) {
              case 100:
                "AcDbProxyEntity" === r10.value && (a10.subclassMarker = "AcDbProxyEntity", n10 = true);
                break;
              case 90:
                a10.proxyEntityClassId = r10.value, t10 = "none";
                break;
              case 91:
                a10.applicationEntityClassId = r10.value, t10 = "none";
                break;
              case 1:
                n10 && (a10.originalDxfName = String(r10.value));
                break;
              case 92:
              case 160:
                a10.graphicsDataSize = r10.value, t10 = "graphics";
                break;
              case 93:
              case 161:
                a10.entityDataSize = r10.value, t10 = "entity";
                break;
              case 96:
              case 162:
                a10.unknownDataSize = r10.value, t10 = "unknown";
                break;
              case 310:
                "graphics" === t10 ? a10.graphicsData = (a10.graphicsData ?? "") + r10.value : "entity" === t10 && (a10.entityData = (a10.entityData ?? "") + r10.value);
                break;
              case 311:
                "unknown" === t10 && (a10.unknownData = (a10.unknownData ?? "") + r10.value);
                break;
              case 330:
              case 340:
              case 350:
              case 360:
                t10 = "none", n10 ? (a10.linkedObjectIds ?? (a10.linkedObjectIds = [])).push(String(r10.value)) : 330 === r10.code && (a10.ownerBlockRecordSoftId = String(r10.value));
                break;
              case 94:
                t10 = "none";
                break;
              case 95:
                a10.objectDrawingFormat = r10.value;
                break;
              case 70:
                a10.originalDataFormat = r10.value;
                break;
              case 5:
                a10.handle = String(r10.value);
                break;
              case 102:
                rp(r10, e10, a10);
                break;
              case 67:
                a10.isInPaperSpace = !!r10.value;
                break;
              case 8:
                a10.layer = String(r10.value);
                break;
              case 6:
                a10.lineType = String(r10.value);
                break;
              case 347:
                a10.materialObjectHardId = String(r10.value);
                break;
              case 62:
                a10.colorIndex = r10.value;
                break;
              case 370:
                a10.lineweight = r10.value;
                break;
              case 48:
                a10.lineTypeScale = r10.value;
                break;
              case 60:
                a10.isVisible = !!r10.value;
                break;
              case 420:
                a10.color = r10.value;
                break;
              case 430:
                a10.colorName = String(r10.value);
                break;
              case 440:
                a10.transparency = r10.value;
                break;
              case 380:
                a10.plotStyleType = r10.value;
                break;
              case 390:
                a10.plotStyleHardId = String(r10.value);
                break;
              case 284:
                a10.shadowMode = r10.value;
                break;
              case 410:
                a10.layoutTabName = String(r10.value);
                break;
              case 1001:
                (a10.xdata ?? (a10.xdata = [])).push(rf(r10, e10));
                break;
              default:
                return e10.rewind(), a10;
            }
            r10 = e10.next();
          }
          return e10.rewind(), a10;
        }
      };
      (w = "ForEntityName") in rh ? Object.defineProperty(rh, w, { value: "ACAD_PROXY_ENTITY", enumerable: true, configurable: true, writable: true }) : rh[w] = "ACAD_PROXY_ENTITY";
      var rE = ((R = {})[R.ProxyEntity = 498] = "ProxyEntity", R);
      var rb = ((V = {})[V.Dwg = 0] = "Dwg", V[V.Dxf = 1] = "Dxf", V);
      var rx = ((B = {})[B.CAST_AND_RECEIVE = 0] = "CAST_AND_RECEIVE", B[B.CAST = 1] = "CAST", B[B.RECEIVE = 2] = "RECEIVE", B[B.IGNORE = 3] = "IGNORE", B);
      var rg = [...ru, { code: 284, name: "shadowMode", parser: ra }, { code: 390, name: "plotStyleHardId", parser: ra }, { code: 380, name: "plotStyleType", parser: ra }, { code: 440, name: "transparency", parser: ra }, { code: 430, name: "colorName", parser: ra }, { code: 420, name: "color", parser: ra }, { code: 310, name: "proxyEntity", isMultiple: true, isReducible: true, parser: (e10, r10, a10) => (a10.proxyEntity ?? "") + e10.value }, { code: [92, 160], name: "proxyByte", parser: ra }, { code: 60, name: "isVisible", parser: rn }, { code: 48, name: "lineTypeScale", parser: ra }, { code: 370, name: "lineweight", parser: ra }, { code: 62, name: "colorIndex", parser: ra }, { code: 347, name: "materialObjectHardId", parser: ra }, { code: 6, name: "lineType", parser: ra }, { code: 8, name: "layer", parser: ra }, { code: 410, name: "layoutTabName", parser: ra }, { code: 67, name: "isInPaperSpace", parser: rn }, { code: 100 }, { code: 330, name: "ownerBlockRecordSoftId", parser: ra }, { code: 102, parser: rp }, { code: 102, parser: rp }, { code: 102, parser: rp }, { code: 5, name: "handle", parser: ra }];
      function rI(e10) {
        return [{ code: 3, name: e10, parser: (e11, r10, a10) => (a10._code3text = (a10._code3text ?? "") + e11.value, a10._code3text + (a10._code1text ?? "")), isMultiple: true, isReducible: true }, { code: 1, name: e10, parser: (e11, r10, a10) => (a10._code1text = e11.value, (a10._code3text ?? "") + a10._code1text) }];
      }
      function ry(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var rD = { extrusionDirection: { x: 0, y: 0, z: 1 } };
      var rT = [{ code: 210, name: "extrusionDirection", parser: rt }, { code: 51, name: "endAngle", parser: ra }, { code: 50, name: "startAngle", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, { code: 40, name: "radius", parser: ra }, { code: 10, name: "center", parser: rt }, { code: 39, name: "thickness", parser: ra }, { code: 100 }, ...rg];
      var rS = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          ry(this, "parser", e8(rT, rD));
        }
      };
      ry(rS, "ForEntityName", "ARC");
      var rO = ((U = {})[U.BeforeText = 0] = "BeforeText", U[U.AboveText = 1] = "AboveText", U[U.None = 2] = "None", U);
      var rA = [{ name: "DIMPOST", code: 3 }, { name: "DIMAPOST", code: 4, defaultValue: "" }, { name: "DIMBLK_OBSOLETE", code: 5 }, { name: "DIMBLK1_OBSOLETE", code: 6 }, { name: "DIMBLK2_OBSOLETE", code: 7 }, { name: "DIMSCALE", code: 40, defaultValue: 1 }, { name: "DIMASZ", code: 41, defaultValue: 0.25 }, { name: "DIMEXO", code: 42, defaultValue: 0.625, defaultValueImperial: 0.0625 }, { name: "DIMDLI", code: 43, defaultValue: 3.75, defaultValueImperial: 0.38 }, { name: "DIMEXE", code: 44, defaultValue: 2.25, defaultValueImperial: 0.28 }, { name: "DIMRND", code: 45, defaultValue: 0 }, { name: "DIMDLE", code: 46, defaultValue: 0 }, { name: "DIMTP", code: 47, defaultValue: 0 }, { name: "DIMTM", code: 48, defaultValue: 0 }, { name: "DIMFXL", code: 49, defaultValue: 1 }, { name: "DIMJOGANG", code: 50, defaultValue: 45 }, { name: "DIMTFILL", code: 69, defaultValue: 0 }, { name: "DIMTFILLCLR", code: 70, defaultValue: 0 }, { name: "DIMTOL", code: 71, defaultValue: 0, defaultValueImperial: 1 }, { name: "DIMLIM", code: 72, defaultValue: 0 }, { name: "DIMTIH", code: 73, defaultValue: 0, defaultValueImperial: 1 }, { name: "DIMTOH", code: 74, defaultValue: 0, defaultValueImperial: 1 }, { name: "DIMSE1", code: 75, defaultValue: 0 }, { name: "DIMSE2", code: 76, defaultValue: 0 }, { name: "DIMTAD", code: 77, defaultValue: eN.Above, defaultValueImperial: eN.Center }, { name: "DIMZIN", code: 78, defaultValue: eM.Trailing, defaultValueImperial: eM.Feet }, { name: "DIMAZIN", code: 79, defaultValue: e_.None }, { name: "DIMARCSYM", code: 90, defaultValue: 0 }, { name: "DIMTXT", code: 140, defaultValue: 2.5, defaultValueImperial: 0.28 }, { name: "DIMCEN", code: 141, defaultValue: 2.5, defaultValueImperial: 0.09 }, { name: "DIMTSZ", code: 142, defaultValue: 0 }, { name: "DIMALTF", code: 143, defaultValue: 25.4 }, { name: "DIMLFAC", code: 144, defaultValue: 1 }, { name: "DIMTVP", code: 145, defaultValue: 0 }, { name: "DIMTFAC", code: 146, defaultValue: 1 }, { name: "DIMGAP", code: 147, defaultValue: 0.625, defaultValueImperial: 0.09 }, { name: "DIMALTRND", code: 148, defaultValue: 0 }, { name: "DIMALT", code: 170, defaultValue: 0 }, { name: "DIMALTD", code: 171, defaultValue: 3, defaultValueImperial: 2 }, { name: "DIMTOFL", code: 172, defaultValue: 1, defaultValueImperial: 0 }, { name: "DIMSAH", code: 173, defaultValue: 0 }, { name: "DIMTIX", code: 174, defaultValue: 0 }, { name: "DIMSOXD", code: 175, defaultValue: 0 }, { name: "DIMCLRD", code: 176, defaultValue: 0 }, { name: "DIMCLRE", code: 177, defaultValue: 0 }, { name: "DIMCLRT", code: 178, defaultValue: 0 }, { name: "DIMADEC", code: 179, defaultValue: 0 }, { name: "DIMUNIT", code: 270 }, { name: "DIMDEC", code: 271, defaultValue: 2, defaultValueImperial: 4 }, { name: "DIMTDEC", code: 272, defaultValue: 2, defaultValueImperial: 4 }, { name: "DIMALTU", code: 273, defaultValue: 2 }, { name: "DIMALTTD", code: 274, defaultValue: 3, defaultValueImperial: 2 }, { name: "DIMAUNIT", code: 275, defaultValue: 0 }, { name: "DIMFRAC", code: 276, defaultValue: 0 }, { name: "DIMLUNIT", code: 277, defaultValue: 2 }, { name: "DIMDSEP", code: 278, defaultValue: 44, defaultValueImperial: 46 }, { name: "DIMTMOVE", code: 279, defaultValue: 0 }, { name: "DIMJUST", code: 280, defaultValue: eF.Center }, { name: "DIMSD1", code: 281, defaultValue: 0 }, { name: "DIMSD2", code: 282, defaultValue: 0 }, { name: "DIMTOLJ", code: 283, defaultValue: ek.Center }, { name: "DIMTZIN", code: 284, defaultValue: eM.Trailing, defaultValueImperial: eM.Feet }, { name: "DIMALTZ", code: 285, defaultValue: eM.Trailing }, { name: "DIMALTTZ", code: 286, defaultValue: eM.Trailing }, { name: "DIMFIT", code: 287 }, { name: "DIMUPT", code: 288, defaultValue: 0 }, { name: "DIMATFIT", code: 289, defaultValue: 3 }, { name: "DIMFXLON", code: 290, defaultValue: 0 }, { name: "DIMTXTDIRECTION", code: 294, defaultValue: 0 }, { name: "DIMTXSTY", code: 340, defaultValue: "Standard" }, { name: "DIMLDRBLK", code: 341, defaultValue: "" }, { name: "DIMBLK", code: 342, defaultValue: "" }, { name: "DIMBLK1", code: 343, defaultValue: "" }, { name: "DIMBLK2", code: 344, defaultValue: "" }, { name: "DIMLTYPE", code: 345, defaultValue: "" }, { name: "DIMLTEX1", code: 346, defaultValue: "" }, { name: "DIMLTEX2", code: 347, defaultValue: "" }, { name: "DIMLWD", code: 371, defaultValue: -2 }, { name: "DIMLWE", code: 372, defaultValue: -2 }];
      var rC = [{ code: 3, name: "styleName", parser: ra }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 51, name: "ocsRotation", parser: ra }, { code: 53, name: "textRotation", parser: ra }, { code: 1, name: "text", parser: ra }, { code: 42, name: "measurement", parser: ra }, { code: 72, name: "textLineSpacingStyle", parser: ra }, { code: 71, name: "attachmentPoint", parser: ra }, { code: 70, name: "dimensionType", parser: ra }, { code: 11, name: "textPoint", parser: rt }, { code: 10, name: "definitionPoint", parser: rt }, { code: 2, name: "name", parser: ra }, { code: 280, name: "version", parser: ra }, { code: 100 }];
      var rL = [{ code: 100 }, { code: 52, name: "obliqueAngle", parser: ra }, { code: 50, name: "rotationAngle", parser: ra }, { code: 14, name: "subDefinitionPoint2", parser: rt }, { code: 13, name: "subDefinitionPoint1", parser: rt }, { code: 12, name: "insertionPoint", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }];
      var rN = [{ code: 16, name: "arcPoint", parser: rt }, { code: 15, name: "centerPoint", parser: rt }, { code: 14, name: "subDefinitionPoint2", parser: rt }, { code: 13, name: "subDefinitionPoint1", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }];
      var rP = [{ code: 14, name: "subDefinitionPoint2", parser: rt }, { code: 13, name: "subDefinitionPoint1", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }];
      var rv = [{ code: 40, name: "leaderLength", parser: ra }, { code: 15, name: "subDefinitionPoint", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }];
      var rM = [{ code: 100, parser(e10, r10, a10) {
        let t10 = (function(e11) {
          switch (e11) {
            case "AcDbAlignedDimension":
              return e8(rL);
            case "AcDb3PointAngularDimension":
            case "AcDb2LineAngularDimension":
              return e8(rN);
            case "AcDbOrdinateDimension":
              return e8(rP);
            case "AcDbRadialDimension":
            case "AcDbDiametricDimension":
              return e8(rv);
          }
          return null;
        })(e10.value);
        if (!t10) return e6;
        t10(e10, r10, a10);
      }, pushContext: true }, ...rA.map((e10) => ({ ...e10, parser: ra })), ...rC, ...rg];
      var r_ = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return e8(rM)(r10, e10, a10), a10;
        }
      };
      (G = "ForEntityName") in r_ ? Object.defineProperty(r_, G, { value: "DIMENSION", enumerable: true, configurable: true, writable: true }) : r_[G] = "DIMENSION";
      var rF = [{ code: 73 }, { code: 17, name: "leaderEnd", parser: rt }, { code: 16, name: "leaderStart", parser: rt }, { code: 71, name: "hasLeader", parser: rn }, { code: 41, name: "endAngle", parser: ra }, { code: 40, name: "startAngle", parser: ra }, { code: 70, name: "isPartial", parser: rn }, { code: 15, name: "centerPoint", parser: rt }, { code: 14, name: "xline2Point", parser: rt }, { code: 13, name: "xline1Point", parser: rt }, { code: 100, name: "subclassMarker", parser: ra, pushContext: true }, ...rA.map((e10) => ({ ...e10, parser: ra })), ...rC, ...rg];
      var rk = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return e8(rF)(r10, e10, a10), a10;
        }
      };
      (H = "ForEntityName") in rk ? Object.defineProperty(rk, H, { value: "ARC_DIMENSION", enumerable: true, configurable: true, writable: true }) : rk[H] = "ARC_DIMENSION";
      var rw = ((j = {})[j.NONE = 0] = "NONE", j[j.INVISIBLE = 1] = "INVISIBLE", j[j.CONSTANT = 2] = "CONSTANT", j[j.VERIFICATION_REQUIRED = 4] = "VERIFICATION_REQUIRED", j[j.PRESET = 8] = "PRESET", j);
      var rR = ((W = {})[W.MULTILINE = 2] = "MULTILINE", W[W.CONSTANT_MULTILINE = 4] = "CONSTANT_MULTILINE", W);
      var rV = ((Y = {})[Y.NONE = 0] = "NONE", Y[Y.MIRRORED_X = 2] = "MIRRORED_X", Y[Y.MIRRORED_Y = 4] = "MIRRORED_Y", Y);
      var rB = ((X = {})[X.LEFT = 0] = "LEFT", X[X.CENTER = 1] = "CENTER", X[X.RIGHT = 2] = "RIGHT", X[X.ALIGNED = 3] = "ALIGNED", X[X.MIDDLE = 4] = "MIDDLE", X[X.FIT = 5] = "FIT", X);
      var rU = ((z = {})[z.BASELINE = 0] = "BASELINE", z[z.BOTTOM = 1] = "BOTTOM", z[z.MIDDLE = 2] = "MIDDLE", z[z.TOP = 3] = "TOP", z);
      function rG(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var rH = { thickness: 0, rotation: 0, xScale: 1, obliqueAngle: 0, styleName: "STANDARD", generationFlag: 0, halign: rB.LEFT, valign: rU.BASELINE, extrusionDirection: { x: 0, y: 0, z: 1 } };
      var rj = [{ code: 73, name: "valign", parser: ra }, { code: 100 }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 11, name: "endPoint", parser: rt }, { code: 72, name: "valign", parser: ra }, { code: 72, name: "halign", parser: ra }, { code: 71, name: "generationFlag", parser: ra }, { code: 7, name: "styleName", parser: ra }, { code: 51, name: "obliqueAngle", parser: ra }, { code: 41, name: "xScale", parser: ra }, { code: 50, name: "rotation", parser: ra }, { code: 1, name: "text", parser: ra }, { code: 40, name: "textHeight", parser: ra }, { code: 10, name: "startPoint", parser: rt }, { code: 39, name: "thickness", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var rW = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          rG(this, "parser", e8(rj, rH));
        }
      };
      function rY(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      rG(rW, "ForEntityName", "TEXT");
      var rX = { ...rH };
      var rz = [{ code: 2 }, { code: 40, name: "annotationScale", parser: ra }, { code: 10, name: "alignmentPoint", parser: rt }, { code: 340, name: "secondaryAttributesHardIds", isMultiple: true, parser: ra }, { code: 70, name: "numberOfSecondaryAttributes", parser: ra }, { code: 70, name: "isReallyLocked", parser: rn }, { code: 70, name: "mtextFlag", parser: ra }, { code: 280, name: "isDuplicatedRecord", parser: rn }, { code: 100 }, { code: 280, name: "isLocked", parser: rn }, { code: 74, name: "valign", parser: ra }, { code: 73 }, { code: 70, name: "attributeFlag", parser: ra }, { code: 2, name: "tag", parser: ra }, { code: 3, name: "prompt", parser: ra }, { code: 280 }, { code: 100, name: "subclassMarker", parser: ra }, ...rj.slice(2)];
      var rK = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          rY(this, "parser", e8(rz, rX));
        }
      };
      function rZ(e10, r10) {
        let a10 = {};
        for (let t10 of e10) {
          let e11 = r10(t10);
          null != e11 && (a10[e11] ?? (a10[e11] = []), a10[e11].push(t10));
        }
        return a10;
      }
      function* r$(e10, r10 = 1 / 0, a10 = 1) {
        for (let t10 = e10; t10 !== r10; t10 += a10) yield t10;
      }
      function rJ(e10) {
        return { x: e10.x ?? 0, y: e10.y ?? 0, z: e10.z ?? 0 };
      }
      function rq(e10) {
        e10.rewind();
        let r10 = e10.next();
        if (101 !== r10.code) throw Error("Bad call for skipEmbeddedObject()");
        do
          r10 = e10.next();
        while (0 !== r10.code);
        e10.rewind();
      }
      function rQ(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      rY(rK, "ForEntityName", "ATTDEF");
      var r0 = { textStyle: "STANDARD", extrusionDirection: { x: 0, y: 0, z: 1 }, rotation: 0 };
      var r1 = [{ code: 46, name: "annotationHeight", parser: ra }, { code: 101, parser(e10, r10) {
        rq(r10);
      } }, { code: 50, name: "columnHeight", parser: ra }, { code: 49, name: "columnGutter", parser: ra }, { code: 48, name: "columnWidth", parser: ra }, { code: 79, name: "columnAutoHeight", parser: ra }, { code: 78, name: "columnFlowReversed", parser: ra }, { code: 76, name: "columnCount", parser: ra }, { code: 75, name: "columnType", parser: ra }, { code: 441, name: "backgroundFillTransparency", parser: ra }, { code: 63, name: "backgroundFillColor", parser: ra }, { code: 45, name: "fillBoxScale", parser: ra }, { code: [...r$(430, 440)], name: "backgroundColor", parser: ra }, { code: [...r$(420, 430)], name: "backgroundColor", parser: ra }, { code: 90, name: "backgroundFill", parser: ra }, { code: 44, name: "lineSpacing", parser: ra }, { code: 73, name: "lineSpacingStyle", parser: ra }, { code: 50, name: "rotation", parser: ra }, { code: 43 }, { code: 42 }, { code: 11, name: "direction", parser: rt }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 7, name: "styleName", parser: ra }, ...rI("text"), { code: 72, name: "drawingDirection", parser: ra }, { code: 71, name: "attachmentPoint", parser: ra }, { code: 41, name: "width", parser: ra }, { code: 40, name: "height", parser: ra }, { code: 10, name: "insertionPoint", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var r2 = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          rQ(this, "parser", e8(r1, r0));
        }
      };
      function r4(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      rQ(r2, "ForEntityName", "MTEXT");
      var r3 = { thickness: 0, rotation: 0, scale: 1, obliqueAngle: 0, textStyle: "STANDARD", textGenerationFlag: 0, horizontalJustification: 0, verticalJustification: 0, extrusionDirection: { x: 0, y: 0, z: 1 } };
      var r7 = [...r1.slice(r1.findIndex(({ name: e10 }) => "columnType" === e10), r1.findIndex(({ name: e10 }) => "subclassMarker" === e10) + 1), { code: 100 }, { code: 0, parser(e10) {
        if (!e9(e10, 0, "MTEXT")) return e6;
      } }, { code: 2, name: "definitionTag", parser: ra }, { code: 40, name: "annotationScale", parser: ra }, { code: 10, name: "alignmentPoint", parser: rt }, { code: 340, name: "secondaryAttributesHardId", parser: ra }, { code: 70, name: "numberOfSecondaryAttributes", parser: ra }, { code: 70, name: "isReallyLocked", parser: rn }, { code: 70, name: "mtextFlag", parser: ra }, { code: 280, name: "isDuplicatedEntriesKeep", parser: rn }, { code: 100 }, { code: 280, name: "lockPositionFlag", parser: rn }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 11, name: "alignmentPoint", parser: rt }, { code: 74, name: "verticalJustification", parser: ra }, { code: 72, name: "horizontalJustification", parser: ra }, { code: 71, name: "textGenerationFlag", parser: ra }, { code: 7, name: "textStyle", parser: ra }, { code: 51, name: "obliqueAngle", parser: ra }, { code: 41, name: "scale", parser: ra }, { code: 50, name: "rotation", parser: ra }, { code: 73 }, { code: 70, name: "attributeFlag", parser: ra }, { code: 2, name: "tag", parser: ra }, { code: 280 }, { code: 100, name: "subclassMarker", parser: ra }, { code: 1, name: "text", parser: ra }, { code: 40, name: "textHeight", parser: ra }, { code: 10, name: "startPoint", parser: rt }, { code: 39, name: "thickness", parser: ra }, { code: 100 }, ...rg];
      var r9 = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          r4(this, "parser", e8(r7, r3));
        }
      };
      function r5(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      r4(r9, "ForEntityName", "ATTRIB");
      var r6 = [...rI("data"), { code: 70, name: "version", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var r8 = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          r5(this, "parser", e8(r6));
        }
      };
      function ae(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      r5(r8, "ForEntityName", "BODY");
      var ar = { thickness: 0, extrusionDirection: { x: 0, y: 0, z: 1 } };
      var aa = [{ code: 210, name: "extrusionDirection", parser: rt }, { code: 40, name: "radius", parser: ra }, { code: 10, name: "center", parser: rt }, { code: 39, name: "thickness", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var at = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          ae(this, "parser", e8(aa, ar));
        }
      };
      function an(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      ae(at, "ForEntityName", "CIRCLE");
      var ao = { extrusionDirection: { x: 0, y: 0, z: 1 } };
      var as = [{ code: 42, name: "endAngle", parser: ra }, { code: 41, name: "startAngle", parser: ra }, { code: 40, name: "axisRatio", parser: ra }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 11, name: "majorAxisEndPoint", parser: rt }, { code: 10, name: "center", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var ai = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          an(this, "parser", e8(as, ao));
        }
      };
      function ac(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      an(ai, "ForEntityName", "ELLIPSE");
      var ad = [{ code: 13, name: "vertices.3", parser: rt }, { code: 12, name: "vertices.2", parser: rt }, { code: 11, name: "vertices.1", parser: rt }, { code: 10, name: "vertices.0", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var al = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          ac(this, "parser", e8(ad));
        }
      };
      ac(al, "ForEntityName", "3DFACE");
      var ap = ((K = {})[K.First = 1] = "First", K[K.Second = 2] = "Second", K[K.Third = 4] = "Third", K[K.Fourth = 8] = "Fourth", K);
      var au = [{ code: 330, name: "sourceBoundaryObjects", parser: ra, isMultiple: true }, { code: 97, name: "numberOfSourceBoundaryObjects", parser: ra }];
      var am = [{ code: 11, name: "end", parser: rt }, { code: 10, name: "start", parser: rt }];
      var af = [{ code: 73, name: "isCCW", parser: rn }, { code: 51, name: "endAngle", parser: ra }, { code: 50, name: "startAngle", parser: ra }, { code: 40, name: "radius", parser: ra }, { code: 10, name: "center", parser: rt }];
      var ah = [{ code: 73, name: "isCCW", parser: rn }, { code: 51, name: "endAngle", parser: ra }, { code: 50, name: "startAngle", parser: ra }, { code: 40, name: "lengthOfMinorAxis", parser: ra }, { code: 11, name: "end", parser: rt }, { code: 10, name: "center", parser: rt }];
      var aE = [{ code: 13, name: "endTangent", parser: rt }, { code: 12, name: "startTangent", parser: rt }, { code: 11, name: "fitDatum", isMultiple: true, parser: rt }, { code: 97, name: "numberOfFitData", parser: ra }, { code: 10, name: "controlPoints", isMultiple: true, parser(e10, r10) {
        let a10 = { ...e5(r10), weight: 1 };
        return 42 === (e10 = r10.next()).code ? a10.weight = e10.value : r10.rewind(), a10;
      } }, { code: 40, name: "knots", isMultiple: true, parser: ra }, { code: 96, name: "numberOfControlPoints", parser: ra }, { code: 95, name: "numberOfKnots", parser: ra }, { code: 74, name: "isPeriodic", parser: rn }, { code: 73, name: "splineFlag", parser: ra }, { code: 94, name: "degree", parser: ra }];
      var ab = { [eK.Line]: am, [eK.Circular]: af, [eK.Elliptic]: ah, [eK.Spline]: aE };
      var ax = [...au, { code: 72, name: "edges", parser(e10, r10) {
        let a10 = { type: e10.value }, t10 = e8(ab[a10.type]);
        if (!t10) throw Error(`Invalid edge type ${a10.type}`);
        return t10(e10 = r10.next(), r10, a10), a10;
      }, isMultiple: true }, { code: 93, name: "numberOfEdges", parser: ra }];
      var ag = [...au, { code: 10, name: "vertices", parser(e10, r10) {
        let a10 = { ...e5(r10), bulge: 0 };
        return 42 === (e10 = r10.next()).code ? a10.bulge = e10.value : r10.rewind(), a10;
      }, isMultiple: true }, { code: 93, name: "numberOfVertices", parser: ra }, { code: 73, name: "isClosed", parser: rn }, { code: 72, name: "hasBulge", parser: rn }];
      function aI(e10, r10) {
        let a10 = { boundaryPathTypeFlag: e10.value }, t10 = a10.boundaryPathTypeFlag & ez.Polyline;
        return (e10 = r10.next(), t10) ? e8(ag)(e10, r10, a10) : e8(ax)(e10, r10, a10), a10;
      }
      var ay = [{ code: 49, name: "dashLengths", parser: ra, isMultiple: true }, { code: 79, name: "numberOfDashLengths", parser: ra }, { code: 45, name: "offset", parser: aD }, { code: 43, name: "base", parser: aD }, { code: 53, name: "angle", parser: ra }];
      function aD(e10, r10) {
        let a10 = e10.code + 1, t10 = { x: e10.value, y: 1 };
        return (e10 = r10.next()).code === a10 ? t10.y = e10.value : r10.rewind(), t10;
      }
      function aT(e10, r10) {
        let a10 = {};
        return e8(ay)(e10, r10, a10), a10;
      }
      function aS(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var aO = { extrusionDirection: { x: 0, y: 0, z: 1 }, gradientRotation: 0, colorTint: 0 };
      var aA = [{ code: 470 }, { code: 463 }, { code: 462, name: "colorTint", parser: ra }, { code: 461, name: "gradientDefinition", parser: ra }, { code: 460, name: "gradientRotation", parser: ra }, { code: 453, name: "numberOfColors", parser: ra }, { code: 452, name: "gradientColorFlag", parser: ra }, { code: 451 }, { code: 450, name: "gradientFlag", parser: ra }, { code: 10, name: "seedPoints", parser: rt, isMultiple: true }, { code: 99 }, { code: 11, name: "offsetVector", parser: rt }, { code: 98, name: "numberOfSeedPoints", parser: ra }, { code: 47, name: "pixelSize", parser: ra }, { code: 53, name: "definitionLines", parser: aT, isMultiple: true }, { code: 78, name: "numberOfDefinitionLines", parser: ra }, { code: 77, name: "isDouble", parser: rn }, { code: 73, name: "isAnnotated", parser: rn }, { code: 41, name: "patternScale", parser: ra }, { code: 52, name: "patternAngle", parser: ra }, { code: 76, name: "patternType", parser: ra }, { code: 75, name: "hatchStyle", parser: ra }, { code: 92, name: "boundaryPaths", parser: aI, isMultiple: true }, { code: 91, name: "numberOfBoundaryPaths", parser: ra }, { code: 71, name: "associativity", parser: ra }, { code: 63, name: "patternFillColor", parser: ra }, { code: 70, name: "solidFill", parser: ra }, { code: 2, name: "patternName", parser: ra }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 10, name: "elevationPoint", parser: rt }, { code: 100, name: "subclassMarker", parser: ra, pushContext: true }, ...rg];
      var aC = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          aS(this, "parser", e8(aA, aO));
        }
      };
      function aL(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      aS(aC, "ForEntityName", "HATCH");
      var aN = { brightness: 50, contrast: 50, fade: 0, clippingBoundaryPath: [] };
      var aP = [{ code: 290, name: "clipMode", parser: ra }, { code: 14, name: "clippingBoundaryPath", isMultiple: true, parser: rt }, { code: 91, name: "countBoundaryPoints", parser: ra }, { code: 71, name: "clippingBoundaryType", parser: ra }, { code: 360, name: "imageDefReactorHandle", parser: ra }, { code: 283, name: "fade", parser: ra }, { code: 282, name: "contrast", parser: ra }, { code: 281, name: "brightness", parser: ra }, { code: 280, name: "isClipped", parser: rn }, { code: 70, name: "flags", parser: ra }, { code: 340, name: "imageDefHandle", parser: ra }, { code: 13, name: "imageSize", parser: rt }, { code: 12, name: "vPixel", parser: rt }, { code: 11, name: "uPixel", parser: rt }, { code: 10, name: "position", parser: rt }, { code: 90, name: "version", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var av = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          aL(this, "parser", e8(aP, aN));
        }
      };
      aL(av, "ForEntityName", "IMAGE");
      var aM = ((Z = {})[Z.ShowImage = 1] = "ShowImage", Z[Z.ShowImageWhenNotAlignedWithScreen = 2] = "ShowImageWhenNotAlignedWithScreen", Z[Z.UseClippingBoundary = 4] = "UseClippingBoundary", Z[Z.TransparencyIsOn = 8] = "TransparencyIsOn", Z);
      var a_ = (($ = {})[$.Rectangular = 1] = "Rectangular", $[$.Polygonal = 2] = "Polygonal", $);
      var aF = ((J = {})[J.Outside = 0] = "Outside", J[J.Inside = 1] = "Inside", J);
      function ak(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var aw = { xScale: 1, yScale: 1, zScale: 1, rotation: 0, columnCount: 0, rowCount: 0, columnSpacing: 0, rowSpacing: 0, extrusionDirection: { x: 0, y: 0, z: 1 } };
      var aR = [{ code: 210, name: "extrusionDirection", parser: rt }, { code: 45, name: "rowSpacing", parser: ra }, { code: 44, name: "columnSpacing", parser: ra }, { code: 71, name: "rowCount", parser: ra }, { code: 70, name: "columnCount", parser: ra }, { code: 50, name: "rotation", parser: ra }, { code: 43, name: "zScale", parser: ra }, { code: 42, name: "yScale", parser: ra }, { code: 41, name: "xScale", parser: ra }, { code: 10, name: "insertionPoint", parser: rt }, { code: 2, name: "name", parser: ra }, { code: 66, name: "isVariableAttributes", parser: rn }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var aV = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          ak(this, "parser", e8(aR, aw));
        }
      };
      function aB(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      ak(aV, "ForEntityName", "INSERT");
      var aU = { isArrowheadEnabled: true };
      var aG = [{ code: 213, name: "offsetFromAnnotation", parser: rt }, { code: 212, name: "offsetFromBlock", parser: rt }, { code: 211, name: "horizontalDirection", parser: rt }, { code: 210, name: "normal", parser: rt }, { code: 340, name: "associatedAnnotation", parser: ra }, { code: 77, name: "byBlockColor", parser: ra }, { code: 10, name: "vertices", parser: rt, isMultiple: true }, { code: 76, name: "numberOfVertices", parser: ra }, { code: 41, name: "textWidth", parser: ra }, { code: 40, name: "textHeight", parser: ra }, { code: 75, name: "isHooklineExists", parser: rn }, { code: 74, name: "isHooklineSameDirection", parser: rn }, { code: 73, name: "leaderCreationFlag", parser: ra }, { code: 72, name: "isSpline", parser: rn }, { code: 71, name: "isArrowheadEnabled", parser: rn }, { code: 3, name: "styleName", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var aH = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          aB(this, "parser", e8(aG, aU));
        }
      };
      aB(aH, "ForEntityName", "LEADER");
      var aj = ((q = {})[q.TextAnnotation = 0] = "TextAnnotation", q[q.ToleranceAnnotation = 1] = "ToleranceAnnotation", q[q.BlockReferenceAnnotation = 2] = "BlockReferenceAnnotation", q[q.NoAnnotation = 3] = "NoAnnotation", q);
      function aW(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var aY = { thickness: 0, extrusionDirection: { x: 0, y: 0, z: 1 } };
      var aX = [{ code: 210, name: "extrusionDirection", parser: rt }, { code: 11, name: "endPoint", parser: rt }, { code: 10, name: "startPoint", parser: rt }, { code: 39, name: "thickness", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var az = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          aW(this, "parser", e8(aX, aY));
        }
      };
      function aK(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      aW(az, "ForEntityName", "LINE");
      var aZ = [{ code: 280, name: "shadowMapSoftness", parser: ra }, { code: 91, name: "shadowMapSize", parser: ra }, { code: 73, name: "shadowType", parser: ra }, { code: 293, name: "isShadowCast", parser: rn }, { code: 51, name: "falloffAngle", parser: ra }, { code: 50, name: "hotspotAngle", parser: ra }, { code: 42, name: "limitEnd", parser: ra }, { code: 41, name: "limitStart", parser: ra }, { code: 292, name: "isAttenuationLimited", parser: rn }, { code: 72, name: "attenuationType", parser: ra }, { code: 11, name: "target", parser: rt }, { code: 10, name: "position", parser: rt }, { code: 40, name: "intensity", parser: ra }, { code: 291, name: "isPlotGlyph", parser: rn }, { code: 290, name: "isOn", parser: rn }, { code: 421, name: "lightColorInstance", parser: ra }, { code: 63, name: "lightColorIndex", parser: ra }, { code: 70, name: "lightType", parser: ra }, { code: 1, name: "name", parser: ra }, { code: 90, name: "version", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var a$ = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          aK(this, "parser", e8(aZ));
        }
      };
      aK(a$, "ForEntityName", "LIGHT");
      var aJ = ((Q = {})[Q.Distant = 1] = "Distant", Q[Q.Point = 2] = "Point", Q[Q.Spot = 3] = "Spot", Q);
      var aq = ((ee = {})[ee.None = 0] = "None", ee[ee.InverseLinear = 1] = "InverseLinear", ee[ee.InverseSquare = 2] = "InverseSquare", ee);
      var aQ = { flag: 0, elevation: 0, thickness: 0, extrusionDirection: { x: 0, y: 0, z: 1 }, vertices: [] };
      var a0 = { bulge: 0 };
      var a1 = [{ code: 42, name: "bulge", parser: ra }, { code: 41, name: "endWidth", parser: ra }, { code: 40, name: "startWidth", parser: ra }, { code: 91, name: "id", parser: ra }, { code: 20, name: "y", parser: ra }, { code: 10, name: "x", parser: ra }];
      var a2 = [{ code: 210, name: "extrusionDirection", parser: rt }, { code: 10, name: "vertices", isMultiple: true, parser(e10, r10) {
        let a10 = {};
        return e8(a1, a0)(e10, r10, a10), a10;
      } }, { code: 39, name: "thickness", parser: ra }, { code: 38, name: "elevation", parser: ra }, { code: 43, name: "constantWidth", parser: ra }, { code: 70, name: "flag", parser: ra }, { code: 90, name: "numberOfVertices", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var a4 = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return e8(a2, aQ)(r10, e10, a10), a10;
        }
      };
      (er = "ForEntityName") in a4 ? Object.defineProperty(a4, er, { value: "LWPOLYLINE", enumerable: true, configurable: true, writable: true }) : a4[er] = "LWPOLYLINE";
      var a3 = ((ea = {})[ea.IS_CLOSED = 1] = "IS_CLOSED", ea[ea.PLINE_GEN = 128] = "PLINE_GEN", ea);
      function a7(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var a9 = [{ code: 90, name: "overridenSubEntityCount", parser: ra }, { code: 140, name: "edgeCreaseWeights", parser: ra, isMultiple: true }, { code: 95, name: "edgeCreaseCount", parser: ra }, { code: 94, parser(e10, r10, a10) {
        a10.edgeCount = e10.value, a10.edgeIndices = [];
        for (let t10 = 0; t10 < a10.edgeCount; ++t10) {
          let t11 = [];
          e10 = r10.next(), t11[0] = e10.value, e10 = r10.next(), t11[1] = e10.value, a10.edgeIndices.push(t11);
        }
      } }, { code: 93, parser(e10, r10, a10) {
        a10.totalFaceIndices = e10.value, a10.faceIndices = [];
        let t10 = [];
        for (let n11 = 0; n11 < a10.totalFaceIndices && !e9(e10, 0); ++n11) e10 = r10.next(), t10.push(e10.value);
        let n10 = 0;
        for (; n10 < t10.length; ) {
          let e11 = t10[n10++], r11 = [];
          for (let a11 = 0; a11 < e11; ++a11) r11.push(t10[n10++]);
          a10.faceIndices.push(r11);
        }
      } }, { code: 10, name: "vertices", parser: rt, isMultiple: true }, { code: 92, name: "verticesCount", parser: ra }, { code: 91, name: "subdivisionLevel", parser: ra }, { code: 40, name: "blendCrease", parser: ra }, { code: 72, name: "isBlendCreased", parser: rn }, { code: 71, name: "version", parser: ra }, { code: 100, name: "subclassMarker", parser: ro, pushContext: true }, ...rg];
      var a5 = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          a7(this, "parser", e8(a9));
        }
      };
      function a6(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      a7(a5, "ForEntityName", "MESH");
      var a8 = [{ code: 42, name: "fillParameters", parser: ra, isMultiple: true }, { code: 75, name: "fillCount", parser: ra }, { code: 41, name: "parameters", parser: ra, isMultiple: true }, { code: 74, name: "parameterCount", parser: ra }];
      var te = [{ code: [74, 41, 75, 42], name: "elements", parser(e10, r10) {
        let a10 = e8(a8), t10 = {};
        return a10(e10, r10, t10), t10;
      }, isMultiple: true }, { code: 13, name: "miterDirection", parser: rt }, { code: 12, name: "direction", parser: rt }, { code: 11, name: "position", parser: rt }];
      var tr = [{ code: [11, 12, 13], name: "segments", parser(e10, r10) {
        let a10 = e8(te), t10 = {};
        return a10(e10, r10, t10), t10;
      }, isMultiple: true }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 10, name: "startPosition", parser: rt }, { code: 73, name: "styleCount", parser: ra }, { code: 72, name: "vertexCount", parser: ra }, { code: 71, name: "flags", parser: ra }, { code: 70, name: "justification", parser: ra }, { code: 40, name: "scale", parser: ra }, { code: 340, name: "styleObjectHandle", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra, pushContext: true }, ...rg];
      var ta = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          a6(this, "parser", e8(tr));
        }
      };
      a6(ta, "ForEntityName", "MLINE");
      var tt = ((et = {})[et.Top = 0] = "Top", et[et.Zero = 1] = "Zero", et[et.Bottom = 2] = "Bottom", et);
      var tn = ((en = {})[en.HasVertex = 1] = "HasVertex", en[en.Closed = 2] = "Closed", en[en.SuppressStartCaps = 4] = "SuppressStartCaps", en[en.SuppressEndCaps = 8] = "SuppressEndCaps", en);
      var to = ((eo = {})[eo.LEFT_TO_RIGHT = 1] = "LEFT_TO_RIGHT", eo[eo.TOP_TO_BOTTOM = 3] = "TOP_TO_BOTTOM", eo[eo.BY_STYLE = 5] = "BY_STYLE", eo);
      function ts(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var ti = {};
      var tc = [{ code: 300, parser: function(e10, r10, a10) {
        let t10;
        if ("CONTEXT_DATA{" === e10.value) for (; r10.hasNext(); ) {
          var n10;
          if (301 === (t10 = r10.next()).code) break;
          switch (t10.code) {
            case 10:
              a10.contentBasePosition = td(t10, r10);
              break;
            case 11:
              a10.normal = td(t10, r10);
              break;
            case 12:
              a10.textAnchor = td(t10, r10);
              break;
            case 13:
              a10.textDirection = td(t10, r10);
              break;
            case 14:
              tp(a10).normal = td(t10, r10);
              break;
            case 15:
              tp(a10).position = td(t10, r10);
              break;
            case 16:
              tp(a10).scale = td(t10, r10);
              break;
            case 40:
              a10.contentScale = t10.value;
              break;
            case 41:
            case 44:
              a10.textHeight = t10.value;
              break;
            case 42:
              a10.textRotation = t10.value;
              break;
            case 43:
              a10.textWidth = t10.value;
              break;
            case 45:
              a10.textLineSpacingFactor = t10.value;
              break;
            case 46:
              tp(a10).rotation = t10.value;
              break;
            case 47:
              (n10 = tp(a10)).transformationMatrix ?? (n10.transformationMatrix = []), tp(a10).transformationMatrix?.push(t10.value);
              break;
            case 90:
              a10.textColor = t10.value;
              break;
            case 91:
              a10.textBackgroundColor = t10.value;
              break;
            case 92:
              a10.textBackgroundTransparency = t10.value;
              break;
            case 93:
              tp(a10).color = t10.value;
              break;
            case 110:
              a10.planeOrigin = td(t10, r10);
              break;
            case 111:
              a10.planeXAxisDirection = td(t10, r10);
              break;
            case 112:
              a10.planeYAxisDirection = td(t10, r10);
              break;
            case 140:
              a10.arrowheadSize = t10.value;
              break;
            case 141:
              a10.textBackgroundScaleFactor = t10.value;
              break;
            case 142:
              a10.textColumnWidth = t10.value;
              break;
            case 143:
              a10.textColumnGutterWidth = t10.value;
              break;
            case 144:
              a10.textColumnHeight = t10.value;
              break;
            case 145:
              a10.landingGap = t10.value;
              break;
            case 170:
              a10.textLineSpacingStyle = t10.value;
              break;
            case 171:
              a10.textAttachment = t10.value;
              break;
            case 172:
              a10.textFlowDirection = t10.value;
              break;
            case 173:
              a10.textColumnType = t10.value;
              break;
            case 290:
              a10.hasMText = t10.value;
              break;
            case 291:
              a10.textBackgroundColorOn = t10.value;
              break;
            case 292:
              a10.textFillOn = t10.value;
              break;
            case 293:
              a10.textUseAutoHeight = t10.value;
              break;
            case 294:
              a10.textColumnFlowReversed = t10.value;
              break;
            case 295:
              a10.textUseWordBreak = t10.value;
              break;
            case 296:
              a10.hasBlock = t10.value;
              break;
            case 297:
              a10.planeNormalReversed = t10.value;
              break;
            case 302:
              "LEADER{" === t10.value && (a10.leaderSections ?? (a10.leaderSections = []), a10.leaderSections.push((function(e11, r11) {
                let a11, t11;
                if ("LEADER{" !== e11.value) return { leaderLines: [] };
                let n11 = { leaderLines: [] };
                for (; r11.hasNext(); ) {
                  if (303 === (t11 = r11.next()).code) {
                    tl(n11, a11);
                    break;
                  }
                  switch (t11.code) {
                    case 290:
                      n11.lastLeaderLinePointSet = t11.value;
                      break;
                    case 291:
                      n11.doglegVectorSet = t11.value;
                      break;
                    case 10:
                      n11.lastLeaderLinePoint = td(t11, r11);
                      break;
                    case 11:
                      n11.doglegVector = td(t11, r11);
                      break;
                    case 12:
                      a11 ?? (a11 = {}), a11.start = td(t11, r11);
                      break;
                    case 13:
                      a11 ?? (a11 = {}), a11.end = td(t11, r11), tl(n11, a11), a11 = void 0;
                      break;
                    case 90:
                      n11.leaderBranchIndex = t11.value;
                      break;
                    case 40:
                      n11.doglegLength = t11.value;
                      break;
                    case 304:
                      "LEADER_LINE{" === t11.value && n11.leaderLines.push((function(e12, r12) {
                        let a12, t12;
                        if ("LEADER_LINE{" !== e12.value) return { vertices: [] };
                        let n12 = { vertices: [] };
                        for (; r12.hasNext(); ) {
                          if (305 === (t12 = r12.next()).code) {
                            tl(n12, a12);
                            break;
                          }
                          switch (t12.code) {
                            case 10:
                              n12.vertices.push(td(t12, r12));
                              break;
                            case 11:
                              a12 ?? (a12 = {}), a12.start = td(t12, r12);
                              break;
                            case 12:
                              a12 ?? (a12 = {}), a12.end = td(t12, r12), tl(n12, a12), a12 = void 0;
                              break;
                            case 90:
                              n12.breakPointIndexes ?? (n12.breakPointIndexes = []), n12.breakPointIndexes.push(t12.value), a12 ?? (a12 = {}), a12.index = t12.value;
                              break;
                            case 91:
                              n12.leaderLineIndex = t12.value;
                          }
                        }
                        return n12;
                      })(t11, r11));
                  }
                }
                return n11;
              })(t10, r10)));
              break;
            case 304:
              "LEADER_LINE{" !== t10.value && (a10.textContent = t10.value, a10.contentType ?? (a10.contentType = 2));
              break;
            case 340:
              a10.textStyleId = t10.value;
              break;
            case 341:
              a10.blockContentId = t10.value, tp(a10).blockContentId = t10.value;
          }
        }
      } }, { code: 270, name: "version", parser: ra }, { code: 340, name: "leaderStyleId", parser: ra }, { code: 90, name: "propertyOverrideFlag", parser: ra }, { code: 170, name: "leaderLineType", parser: ra }, { code: 91, name: "leaderLineColor", parser: ra }, { code: 341, name: "leaderLineTypeId", parser: ra }, { code: 171, name: "leaderLineWeight", parser: ra }, { code: 290, name: "landingEnabled", parser: rn }, { code: 291, name: "doglegEnabled", parser: rn }, { code: [40, 41], name: "doglegLength", parser: ra }, { code: 342, name: "arrowheadId", parser: ra }, { code: 42, name: "arrowheadSize", parser: ra }, { code: 172, name: "contentType", parser: ra }, { code: 343, name: "textStyleId", parser: ra }, { code: 173, name: "textLeftAttachmentType", parser: ra }, { code: 95, name: "textRightAttachmentType", parser: ra }, { code: 174, name: "textAngleType", parser: ra }, { code: 175, name: "textAlignmentType", parser: ra }, { code: 92, name: "textColor", parser: ra }, { code: 292, name: "textFrameEnabled", parser: rn }, { code: 344, parser: function(e10, r10, a10) {
        a10.blockContentId = e10.value, tp(a10).blockContentId = e10.value;
      } }, { code: 93, name: "blockContentColor", parser: ra }, { code: 10, name: "blockContentScale", parser: rt }, { code: 43, name: "blockContentRotation", parser: ra }, { code: 176, name: "blockContentConnectionType", parser: ra }, { code: 293, name: "annotativeScaleEnabled", parser: rn }, { code: 94, parser: function(e10, r10, a10) {
        a10.arrowheadOverrides ?? (a10.arrowheadOverrides = []), a10.arrowheadOverrides.push({ index: e10.value });
      }, isMultiple: true }, { code: 345, parser: function(e10, r10, a10) {
        var t10;
        ((t10 = a10).arrowheadOverrides ?? (t10.arrowheadOverrides = []), t10.arrowheadOverrides.length || t10.arrowheadOverrides.push({}), t10.arrowheadOverrides[t10.arrowheadOverrides.length - 1]).handle = e10.value;
      }, isMultiple: true }, { code: 330, parser: function(e10, r10, a10) {
        a10.blockAttributes ?? (a10.blockAttributes = []), a10.blockAttributes.push({ id: e10.value });
      }, isMultiple: true }, { code: 177, parser: function(e10, r10, a10) {
        tu(a10).index = e10.value;
      }, isMultiple: true }, { code: 44, parser: function(e10, r10, a10) {
        tu(a10).width = e10.value;
      }, isMultiple: true }, { code: 302, parser: function(e10, r10, a10) {
        tu(a10).text = e10.value;
      }, isMultiple: true }, { code: 294, name: "textDirectionNegative", parser: rn }, { code: 178, name: "textAlignInIPE", parser: ra }, { code: 179, name: "textAttachmentPoint", parser: ra }, { code: 271, name: "textAttachmentDirection", parser: ra }, { code: 272, name: "bottomTextAttachmentDirection", parser: ra }, { code: 273, name: "topTextAttachmentDirection", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      function td(e10, r10) {
        return rJ(e5(r10));
      }
      function tl(e10, r10) {
        (r10?.start || r10?.end) && (e10.breaks ?? (e10.breaks = []), e10.breaks.push(r10));
      }
      function tp(e10) {
        return e10.blockContent ?? (e10.blockContent = {});
      }
      function tu(e10) {
        return e10.blockAttributes ?? (e10.blockAttributes = []), e10.blockAttributes.length || e10.blockAttributes.push({}), e10.blockAttributes[e10.blockAttributes.length - 1];
      }
      var tm = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          ts(this, "parser", e8(tc, ti));
        }
      };
      function tf(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      ts(tm, "ForEntityName", "MULTILEADER");
      var th = { thickness: 0, extrusionDirection: { x: 0, y: 0, z: 1 }, angle: 0 };
      var tE = [{ code: 50, name: "angle", parser: ra }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 39, name: "thickness", parser: ra }, { code: 10, name: "position", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var tb = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tf(this, "parser", e8(tE, th));
        }
      };
      function tx(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      tf(tb, "ForEntityName", "POINT");
      var tg = { startWidth: 0, endWidth: 0, bulge: 0, tangentDirection: 0 };
      var tI = [{ code: 91, name: "id", parser: ra }, { code: [...r$(71, 75)], name: "faces", isMultiple: true, parser: ra }, { code: 50, name: "tangentDirection", parser: ra }, { code: 70, name: "flag", parser: ra }, { code: 42, name: "bulge", parser: ra }, { code: 41, name: "endWidth", parser: ra }, { code: 40, name: "startWidth", parser: ra }, { code: 30, name: "z", parser: ra }, { code: 20, name: "y", parser: ra }, { code: 10, name: "x", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, { code: 100 }, ...rg];
      var ty = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tx(this, "parser", e8(tI, tg));
        }
      };
      function tD(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      tx(ty, "ForEntityName", "VERTEX");
      var tT = { thickness: 0, flag: 0, startWidth: 0, endWidth: 0, meshMVertexCount: 0, meshNVertexCount: 0, surfaceMDensity: 0, surfaceNDensity: 0, smoothType: 0, extrusionDirection: { x: 0, y: 0, z: 1 }, vertices: [] };
      var tS = [{ code: 0, name: "vertices", isMultiple: true, parser: (e10, r10) => e9(e10, 0, "VERTEX") ? (e10 = r10.next(), new ty().parseEntity(r10, e10)) : e6 }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 75, name: "smoothType", parser: ra }, { code: 74, name: "surfaceNDensity", parser: ra }, { code: 73, name: "surfaceMDensity", parser: ra }, { code: 72, name: "meshNVertexCount", parser: ra }, { code: 71, name: "meshMVertexCount", parser: ra }, { code: 41, name: "endWidth", parser: ra }, { code: 40, name: "startWidth", parser: ra }, { code: 70, name: "flag", parser: ra }, { code: 39, name: "thickness", parser: ra }, { code: 30, name: "elevation", parser: ra }, { code: 20 }, { code: 10 }, { code: 66 }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var tO = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tD(this, "parser", e8(tS, tT));
        }
      };
      tD(tO, "ForEntityName", "POLYLINE");
      var tA = ((es = {})[es.CLOSED_POLYLINE = 1] = "CLOSED_POLYLINE", es[es.CURVE_FIT = 2] = "CURVE_FIT", es[es.SPLINE_FIT = 4] = "SPLINE_FIT", es[es.POLYLINE_3D = 8] = "POLYLINE_3D", es[es.POLYGON_3D = 16] = "POLYGON_3D", es[es.CLOSED_POLYGON = 32] = "CLOSED_POLYGON", es[es.POLYFACE = 64] = "POLYFACE", es[es.CONTINUOUS = 128] = "CONTINUOUS", es);
      var tC = ((ei = {})[ei.NONE = 0] = "NONE", ei[ei.QUADRATIC = 5] = "QUADRATIC", ei[ei.CUBIC = 6] = "CUBIC", ei[ei.BEZIER = 8] = "BEZIER", ei);
      function tL(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var tN = [{ code: 11, name: "direction", parser: rt }, { code: 10, name: "position", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var tP = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tL(this, "parser", e8(tN));
        }
      };
      function tv(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      tL(tP, "ForEntityName", "RAY");
      var tM = [...rI("data"), { code: 70, name: "version", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var t_ = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tv(this, "parser", e8(tM));
        }
      };
      function tF(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      tv(t_, "ForEntityName", "REGION");
      var tk = { vertices: [], backLineVertices: [] };
      var tw = [{ code: 360, name: "geometrySettingHardId", parser: ra }, { code: 12, name: "backLineVertices", isMultiple: true, parser: rt }, { code: 93, name: "numberOfBackLineVertices", parser: ra }, { code: 11, name: "vertices", isMultiple: true, parser: rt }, { code: 92, name: "verticesCount", parser: ra }, { code: [63, 411], name: "indicatorColor", parser: ra }, { code: 70, name: "indicatorTransparency", parser: ra }, { code: 41, name: "bottomHeight", parser: ra }, { code: 40, name: "topHeight", parser: ra }, { code: 10, name: "verticalDirection", parser: rt }, { code: 1, name: "name", parser: ra }, { code: 91, name: "flag", parser: ra }, { code: 90, name: "state", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var tR = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tF(this, "parser", e8(tw, tk));
        }
      };
      function tV(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      tF(tR, "ForEntityName", "SECTION");
      var tB = { thickness: 0, rotation: 0, xScale: 1, obliqueAngle: 0, extrusionDirection: { x: 0, y: 0, z: 1 } };
      var tU = [{ code: 210, name: "extrusionDirection", parser: rt }, { code: 51, name: "obliqueAngle", parser: ra }, { code: 41, name: "xScale", parser: ra }, { code: 50, name: "rotation", parser: ra }, { code: 2, name: "shapeName", parser: ra }, { code: 40, name: "size", parser: ra }, { code: 10, name: "insertionPoint", parser: rt }, { code: 39, name: "thickness", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var tG = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tV(this, "parser", e8(tU, tB));
        }
      };
      function tH(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      tV(tG, "ForEntityName", "SHAPE");
      var tj = { points: [], thickness: 0, extrusionDirection: { x: 0, y: 0, z: 1 } };
      var tW = [{ code: 210, name: "extrusionDirection", parser: rt }, { code: 39, name: "thickness", parser: ra }, { code: [...r$(10, 14)], name: "points", isMultiple: true, parser: rt }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var tY = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tH(this, "parser", e8(tW, tj));
        }
      };
      function tX(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      tH(tY, "ForEntityName", "SOLID");
      var tz = [{ code: 350, name: "historyObjectSoftId", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rI("data"), { code: 70, name: "version", parser: ra }, { code: 100 }, ...rg];
      var tK = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tX(this, "parser", e8(tz));
        }
      };
      function tZ(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      tX(tK, "ForEntityName", "3DSOLID");
      var t$ = { knotTolerance: 1e-6, controlTolerance: 1e-6, fitTolerance: 1e-9, knotValues: [], controlPoints: [], fitPoints: [] };
      var tJ = [{ code: 11, name: "fitPoints", isMultiple: true, parser: rt }, { code: 10, name: "controlPoints", isMultiple: true, parser: rt }, { code: 41, name: "weights", isMultiple: true, parser: ra }, { code: 40, name: "knots", isMultiple: true, parser: ra }, { code: 13, name: "endTangent", parser: rt }, { code: 12, name: "startTangent", parser: rt }, { code: 44, name: "fitTolerance", parser: ra }, { code: 43, name: "controlTolerance", parser: ra }, { code: 42, name: "knotTolerance", parser: ra }, { code: 74, name: "numberOfFitPoints", parser: ra }, { code: 73, name: "numberOfControlPoints", parser: ra }, { code: 72, name: "numberOfKnots", parser: ra }, { code: 71, name: "degree", parser: ra }, { code: 70, name: "flag", parser: ra }, { code: 210, name: "normal", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var tq = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          tZ(this, "parser", e8(tJ, t$));
        }
      };
      tZ(tq, "ForEntityName", "SPLINE");
      var tQ = ((ec = {})[ec.NONE = 0] = "NONE", ec[ec.CLOSED = 1] = "CLOSED", ec[ec.PERIODIC = 2] = "PERIODIC", ec[ec.RATIONAL = 4] = "RATIONAL", ec[ec.PLANAR = 8] = "PLANAR", ec[ec.LINEAR = 16] = "LINEAR", ec);
      function t0(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var t1 = [{ code: 280, name: "shadowMapSoftness", parser: ra }, { code: 71, name: "shadowMapSize", parser: ra }, { code: 70, name: "shadowType", parser: ra }, { code: 292, name: "isSummerTime", parser: rn }, { code: 92, name: "time", parser: ra }, { code: 91, name: "julianDay", parser: ra }, { code: 291, name: "hasShadow", parser: rn }, { code: 40, name: "intensity", parser: ra }, { code: 421, name: "lightColorInstance", parser: ra }, { code: 63, name: "lightColorIndex", parser: ra }, { code: 290, name: "isOn", parser: rn }, { code: 90, name: "version", parser: ra }, { code: 100, name: "subclassMarker", parser: ra, pushContext: true }, ...rg.filter((e10) => 100 !== e10.code)];
      var t2 = class {
        parseEntity(e10, r10) {
          let a10 = { layer: "" };
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          t0(this, "parser", e8(t1));
        }
      };
      function t4(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      t0(t2, "ForEntityName", "SUN");
      var t3 = [{ code: 11, name: "xAxisDirection", parser: rt }, { code: 210, name: "extrusionDirection", parser: rt }, { code: 1, name: "text", parser: ra }, { code: 10, name: "position", parser: rt }, { code: 3, name: "styleName", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var t7 = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          t4(this, "parser", e8(t3));
        }
      };
      t4(t7, "ForEntityName", "TOLERANCE");
      var t9 = ((ed = {})[ed.CREATED_BY_CURVE_FIT = 1] = "CREATED_BY_CURVE_FIT", ed[ed.TANGENT_DEFINED = 2] = "TANGENT_DEFINED", ed[ed.NOT_USED = 4] = "NOT_USED", ed[ed.CREATED_BY_SPLINE_FIT = 8] = "CREATED_BY_SPLINE_FIT", ed[ed.SPLINE_CONTROL_POINT = 16] = "SPLINE_CONTROL_POINT", ed[ed.FOR_POLYLINE = 32] = "FOR_POLYLINE", ed[ed.FOR_POLYGON = 64] = "FOR_POLYGON", ed[ed.POLYFACE = 128] = "POLYFACE", ed);
      var t5 = [{ code: [335, 343, 344, 91], name: "softPointers", isMultiple: true, parser: ra }, { code: 361, name: "sunId", parser: ra }, { code: 431, name: "ambientLightColorName", parser: ra }, { code: 421, name: "ambientLightColorInstance", parser: ra }, { code: 63, name: "ambientLightColorIndex", parser: ra }, { code: 142, name: "contrast", parser: ra }, { code: 141, name: "brightness", parser: ra }, { code: 282, name: "defaultLightingType", parser: ra }, { code: 292, name: "isDefaultLighting", parser: rn }, { code: 348, name: "visualStyleId", parser: ra }, { code: 333, name: "shadePlotId", parser: ra }, { code: 332, name: "backgroundId", parser: ra }, { code: 61, name: "majorGridFrequency", parser: ra }, { code: 170, name: "shadePlotMode", parser: ra }, { code: 146, name: "elevation", parser: ra }, { code: 79, name: "orthographicType", parser: ra }, { code: 346, name: "ucsBaseId", parser: ra }, { code: 345, name: "ucsId", parser: ra }, { code: 112, name: "ucsYAxis", parser: rt }, { code: 111, name: "ucsXAxis", parser: rt }, { code: 110, name: "ucsOrigin", parser: rt }, { code: 74, name: "iconFlag", parser: ra }, { code: 71, name: "ucsPerViewport", parser: ra }, { code: 281, name: "renderMode", parser: ra }, { code: 1, name: "sheetName", parser: ra }, { code: 340, name: "clippingBoundaryId", parser: ra }, { code: 90, name: "statusBitFlags", parser: ra }, { code: 331, name: "frozenLayerIds", isMultiple: true, parser: ra }, { code: 72, name: "circleZoomPercent", parser: ra }, { code: 51, name: "viewTwistAngle", parser: ra }, { code: 50, name: "snapAngle", parser: ra }, { code: 45, name: "viewHeight", parser: ra }, { code: 44, name: "backClipZ", parser: ra }, { code: 43, name: "frontClipZ", parser: ra }, { code: 42, name: "perspectiveLensLength", parser: ra }, { code: 17, name: "targetPoint", parser: rt }, { code: 16, name: "viewDirection", parser: rt }, { code: 15, name: "gridSpacing", parser: rt }, { code: 14, name: "snapSpacing", parser: rt }, { code: 13, name: "snapBase", parser: rt }, { code: 12, name: "displayCenter", parser: rt }, { code: 69, name: "viewportId", parser: ra }, { code: 68, name: "status", parser: ra }, { code: 41, name: "height", parser: ra }, { code: 40, name: "width", parser: ra }, { code: 10, name: "viewportCenter", parser: rt }, { code: 100, name: "subclassMarker", parser: ra, pushContext: true }, ...rg];
      var t6 = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return e8(t5)(r10, e10, a10), a10;
        }
      };
      function t8(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      (el = "ForEntityName") in t6 ? Object.defineProperty(t6, el, { value: "VIEWPORT", enumerable: true, configurable: true, writable: true }) : t6[el] = "VIEWPORT";
      var ne = { brightness: 50, constrast: 50, fade: 0 };
      var nr = [{ code: 14, name: "boundary", isMultiple: true, parser: rt }, { code: 91, name: "numberOfVertices", parser: ra }, { code: 71, name: "boundaryType", parser: ra }, { code: 360, name: "imageDefReactorHardId", parser: ra }, { code: 283, name: "fade", parser: ra }, { code: 282, name: "contrast", parser: ra }, { code: 281, name: "brightness", parser: ra }, { code: 280, name: "isClipping", parser: rn }, { code: 70, name: "displayFlag", parser: ra }, { code: 340, name: "imageDefHardId", parser: ra }, { code: 13, name: "imageSize", parser: rt }, { code: 12, name: "vDirection", parser: rt }, { code: 11, name: "uDirection", parser: rt }, { code: 10, name: "position", parser: rt }, { code: 90, name: "classVersion", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var na = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          t8(this, "parser", e8(nr, ne));
        }
      };
      t8(na, "ForEntityName", "WIPEOUT");
      var nt = ((ep = {})[ep.ShowImage = 1] = "ShowImage", ep[ep.ShowImageWhenNotAligned = 2] = "ShowImageWhenNotAligned", ep[ep.UseClippingBoundary = 4] = "UseClippingBoundary", ep[ep.Transparency = 8] = "Transparency", ep);
      function nn(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var no = [{ code: 11, name: "direction", parser: rt }, { code: 10, name: "position", parser: rt }, { code: 100, name: "subclassMarker", parser: ra }, ...rg];
      var ns = class {
        parseEntity(e10, r10) {
          let a10 = {};
          return this.parser(r10, e10, a10), a10;
        }
        constructor() {
          nn(this, "parser", e8(no));
        }
      };
      nn(ns, "ForEntityName", "XLINE");
      var ni = 0;
      function nc(e10) {
        if (!e10) throw TypeError("entity cannot be undefined or null");
        e10.handle || (e10.handle = ni++);
      }
      var nd = Object.fromEntries([rh, rS, rk, rK, r9, r8, at, r_, ai, al, av, aV, aH, az, a$, a4, a5, ta, r2, tm, tb, tO, tP, t_, tR, tG, tY, tK, tq, t2, rW, t7, aC, ty, t6, na, ns].map((e10) => [e10.ForEntityName, new e10()]));
      function nl(e10, r10) {
        let a10 = [];
        for (; !e9(e10, 0, "EOF"); ) {
          if (0 === e10.code) {
            if ("ENDBLK" === e10.value || "ENDSEC" === e10.value) {
              r10.rewind();
              break;
            }
            let t10 = nd[e10.value];
            if (t10) {
              let n10 = e10.value;
              e10 = r10.next();
              let o2 = t10.parseEntity(r10, e10);
              o2.type = n10, nc(o2), a10.push(o2);
            } else r10.debug && console.warn(`Unsupported ENTITY type: ${e10.value}`);
          }
          e10 = r10.next();
        }
        return a10;
      }
      function np(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var nu = class {
        next() {
          if (!this.hasNext()) return this._eof ? this.debug && console.warn("Cannot call 'next' after EOF group has been read") : this.debug && console.warn("Unexpected end of input: EOF group not read before end of file. Ended on code " + this._data[this._pointer]), { code: 0, value: "EOF" };
          let e10 = parseInt(this._data[this._pointer++], 10), r10 = nm(e10, this._data[this._pointer++], this.debug), a10 = { code: e10, value: r10 };
          return e9(a10, 0, "EOF") && (this._eof = true), this.lastReadGroup = a10, a10;
        }
        peek() {
          if (!this.hasNext()) if (this._eof) throw Error("Cannot call 'next' after EOF group has been read");
          else throw Error("Unexpected end of input: EOF group not read before end of file. Ended on code " + this._data[this._pointer]);
          let e10 = { code: parseInt(this._data[this._pointer]), value: 0 };
          return e10.value = nm(e10.code, this._data[this._pointer + 1], this.debug), e10;
        }
        rewind(e10) {
          e10 = e10 || 1, this._pointer = this._pointer - 2 * e10;
        }
        hasNext() {
          return !this._eof && !(this._pointer > this._data.length - 2);
        }
        isEOF() {
          return this._eof;
        }
        constructor(e10, r10 = false) {
          np(this, "_data", void 0), np(this, "debug", void 0), np(this, "_pointer", void 0), np(this, "_eof", void 0), np(this, "lastReadGroup", void 0), this._data = e10, this.debug = r10, this.lastReadGroup = { code: 0, value: 0 }, this._pointer = 0, this._eof = false;
        }
      };
      function nm(e10, r10, a10 = false) {
        var t10;
        let n10 = (t10 = r10).endsWith("\r") ? t10.slice(0, -1) : t10;
        return e10 <= 9 ? n10 : e10 >= 10 && e10 <= 59 ? parseFloat(r10.trim()) : e10 >= 60 && e10 <= 99 ? parseInt(r10.trim()) : e10 >= 100 && e10 <= 109 ? n10 : e10 >= 110 && e10 <= 149 ? parseFloat(r10.trim()) : e10 >= 160 && e10 <= 179 ? parseInt(r10.trim()) : e10 >= 210 && e10 <= 239 ? parseFloat(r10.trim()) : e10 >= 270 && e10 <= 289 ? parseInt(r10.trim()) : e10 >= 290 && e10 <= 299 ? (function(e11) {
          if ("0" === e11) return false;
          if ("1" === e11) return true;
          throw TypeError("String '" + e11 + "' cannot be cast to Boolean type");
        })(r10.trim()) : e10 >= 300 && e10 <= 369 ? n10 : e10 >= 370 && e10 <= 389 ? parseInt(r10.trim()) : e10 >= 390 && e10 <= 399 ? n10 : e10 >= 400 && e10 <= 409 ? parseInt(r10.trim()) : e10 >= 410 && e10 <= 419 ? n10 : e10 >= 420 && e10 <= 429 ? parseInt(r10.trim()) : e10 >= 430 && e10 <= 439 ? n10 : e10 >= 440 && e10 <= 459 ? parseInt(r10.trim()) : e10 >= 460 && e10 <= 469 ? parseFloat(r10.trim()) : e10 >= 470 && e10 <= 481 || 999 === e10 || e10 >= 1e3 && e10 <= 1009 ? n10 : e10 >= 1010 && e10 <= 1059 ? parseFloat(r10.trim()) : e10 >= 1060 && e10 <= 1071 ? parseInt(r10.trim()) : (a10 && console.warn("WARNING: Group code does not have a defined type: %j", { code: e10, value: r10 }), n10);
      }
      function nf(e10, r10) {
        let a10 = null, t10 = {};
        for (; !e9(e10, 0, "EOF") && !e9(e10, 0, "ENDSEC"); ) 9 === e10.code ? a10 = e10.value : 10 === e10.code ? t10[a10] = e5(r10) : t10[a10] = e10.value, e10 = r10.next();
        return t10;
      }
      var nh = [{ code: 100, name: "subclassMarker", parser: ra }, { code: 330, name: "ownerObjectId", parser: ra }, { code: 102, isMultiple: true, parser(e10, r10) {
        for (; !e9(e10, 0, "EOF") && !e9(e10, 102, "}"); ) e10 = r10.next();
      } }, { code: 5, name: "handle", parser: ra }];
      var nE = [{ code: 70, name: "flag", parser: ra }, { code: 2, name: "appName", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nh];
      var nb = e8(nE);
      var nx = e8([{ code: 310, name: "bmpPreview", parser: ra }, { code: 281, name: "scalability", parser: ra }, { code: 280, name: "explodability", parser: ra }, { code: 70, name: "insertionUnits", parser: ra }, { code: 340, name: "layoutObjects", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nh]);
      var ng = e8([...rA.map((e10) => ({ ...e10, parser: ra })), { code: 70, name: "standardFlag", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, { code: 105, name: "handle", parser: ra }, ...nh.filter((e10) => 5 !== e10.code)]);
      var nI = e8([{ code: 347, name: "materialObjectId", parser: ra }, { code: 390, name: "plotStyleNameObjectId", parser: ra }, { code: 370, name: "lineweight", parser: ra }, { code: 290, name: "isPlotting", parser: rn }, { code: 6, name: "lineType", parser: ra }, { code: 62, name: "colorIndex", parser: ra }, { code: 70, name: "standardFlag", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nh]);
      var ny = e8([{ code: 9, name: "text", parser: ra }, { code: 45, name: "offsetY", parser: ra }, { code: 44, name: "offsetX", parser: ra }, { code: 50, name: "rotation", parser: ra }, { code: 46, name: "scale", parser: ra }, { code: 340, name: "styleObjectId", parser: ra }, { code: 75, name: "shapeNumber", parser: ra }, { code: 74, name: "elementTypeFlag", parser: ra }, { code: 49, name: "elementLength", parser: ra }], { elementTypeFlag: 0, elementLength: 0 });
      var nD = e8([{ code: 49, name: "pattern", parser(e10, r10) {
        let a10 = {};
        return ny(e10, r10, a10), a10;
      }, isMultiple: true }, { code: 40, name: "totalPatternLength", parser: ra }, { code: 73, name: "numberOfLineTypes", parser: ra }, { code: 72, parser: ra }, { code: 3, name: "description", parser: ra }, { code: 70, name: "standardFlag", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nh]);
      var nT = e8([{ code: 1e3, name: "extendedFont", parser: ra }, { code: 1001 }, { code: 4, name: "bigFont", parser: ra }, { code: 3, name: "font", parser: ra }, { code: 42, name: "lastHeight", parser: ra }, { code: 71, name: "textGenerationFlag", parser: ra }, { code: 50, name: "obliqueAngle", parser: ra }, { code: 41, name: "widthFactor", parser: ra }, { code: 40, name: "fixedTextHeight", parser: ra }, { code: 70, name: "standardFlag", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nh]);
      var nS = [{ code: 13, name: "orthographicOrigin", parser: rt }, { code: 71, name: "orthographicType", parser: ra }, { code: 346, name: "baseUcsHandle", parser: ra }, { code: 146, name: "elevation", parser: ra }, { code: 79, name: "isOrthographic", parser: rn }, { code: 12, name: "yAxis", parser: rt }, { code: 11, name: "xAxis", parser: rt }, { code: 10, name: "origin", parser: rt }, { code: 70, name: "flag", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nh];
      var nO = e8(nS);
      var nA = [{ code: 346, name: "baseUcsId", parser: ra }, { code: 345, name: "ucsId", parser: ra }, { code: 146, name: "elevation", parser: ra }, { code: 79, name: "orthographicType", parser: ra }, { code: 112, name: "ucsYAxis", parser: rt }, { code: 111, name: "ucsXAxis", parser: rt }, { code: 110, name: "ucsOrigin", parser: rt }, { code: 361, name: "sunHardId", parser: ra }, { code: 348, name: "styleHardId", parser: ra }, { code: 334, name: "liveSectionSoftId", parser: ra }, { code: 332, name: "backgroundSoftId", parser: ra }, { code: 73, name: "isPlottable", parser: rn }, { code: 72, name: "isUcsAssociated", parser: rn }, { code: 281, name: "renderMode", parser: ra }, { code: 71, name: "viewMode", parser: ra }, { code: 50, name: "twistAngle", parser: ra }, { code: 44, name: "backClippingPlane", parser: ra }, { code: 43, name: "frontClippingPlane", parser: ra }, { code: 42, name: "lensLength", parser: ra }, { code: 12, name: "target", parser: rt }, { code: 11, name: "direction", parser: rt }, { code: 10, name: "center", parser: rt }, { code: 41, name: "width", parser: ra }, { code: 40, name: "height", parser: ra }, { code: 70, name: "flag", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nh];
      var nC = e8(nA);
      var nL = e8([{ code: [63, 421, 431], name: "ambientColor", parser: ra }, { code: 142, name: "contrast", parser: ra }, { code: 141, name: "brightness", parser: ra }, { code: 282, name: "defaultLightingType", parser: ra }, { code: 292, name: "isDefaultLightingOn", parser: rn }, { code: 348, name: "visualStyleObjectId", parser: ra }, { code: 333, name: "shadePlotObjectId", parser: ra }, { code: 332, name: "backgroundObjectId", parser: ra }, { code: 61, name: "majorGridLines", parser: ra }, { code: 170, name: "shadePlotSetting", parser: ra }, { code: 146, name: "elevation", parser: ra }, { code: 79, name: "orthographicType", parser: ra }, { code: 112, name: "ucsYAxis", parser: rt }, { code: 111, name: "ucsXAxis", parser: rt }, { code: 110, name: "ucsOrigin", parser: rt }, { code: 74, name: "ucsIconSetting", parser: ra }, { code: 71, name: "viewMode", parser: ra }, { code: 281, name: "renderMode", parser: ra }, { code: 1, name: "styleSheet", parser: ra }, { code: [331, 441], name: "frozenLayers", parser: ra, isMultiple: true }, { code: 72, name: "circleSides", parser: ra }, { code: 51, name: "viewTwistAngle", parser: ra }, { code: 50, name: "snapRotationAngle", parser: ra }, { code: 45, name: "viewHeight", parser: ra }, { code: 44, name: "backClippingPlane", parser: ra }, { code: 43, name: "frontClippingPlane", parser: ra }, { code: 42, name: "lensLength", parser: ra }, { code: 41, name: "aspectRatio", parser: ra }, { code: 40, name: "viewHeight", parser: ra }, { code: 17, name: "viewTarget", parser: rt }, { code: 16, name: "viewDirectionFromTarget", parser: rt }, { code: 15, name: "gridSpacing", parser: rt }, { code: 14, name: "snapSpacing", parser: rt }, { code: 13, name: "snapBasePoint", parser: rt }, { code: 12, name: "center", parser: rt }, { code: 11, name: "upperRightCorner", parser: rt }, { code: 10, name: "lowerLeftCorner", parser: rt }, { code: 70, name: "standardFlag", parser: ra }, { code: 2, name: "name", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nh]);
      var nN = { APPID: nb, BLOCK_RECORD: nx, DIMSTYLE: ng, LAYER: nI, LTYPE: nD, STYLE: nT, UCS: nO, VIEW: nC, VPORT: nL };
      var nP = e8([{ code: 70, name: "maxNumberOfEntries", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, { code: 330, name: "ownerObjectId", parser: ra }, { code: 102 }, { code: 360, isMultiple: true }, { code: 102 }, { code: 5, name: "handle", parser: ra }, { code: 2, name: "name", parser: ra }]);
      function nv(e10, r10) {
        let a10 = {};
        for (; !e9(e10, 0, "EOF") && !e9(e10, 0, "ENDSEC"); ) {
          if (e9(e10, 0, "TABLE")) {
            e10 = r10.next();
            let t10 = { entries: [] };
            nP(e10, r10, t10), a10[t10.name] = t10;
          }
          if (e9(e10, 0) && !e9(e10, 0, "ENDTAB")) {
            let t10 = e10.value;
            e10 = r10.next();
            let n10 = nN[t10];
            if (!n10) {
              r10.debug && console.warn(`parseTable: Invalid table name '${t10}'`), e10 = r10.next();
              continue;
            }
            let o2 = {};
            n10(e10, r10, o2), a10[t10]?.entries.push(o2);
          }
          e10 = r10.next();
        }
        return a10;
      }
      function nM(e10, r10) {
        let a10 = {};
        for (; !e9(e10, 0, "EOF") && !e9(e10, 0, "ENDSEC"); ) {
          if (e9(e10, 0, "BLOCK")) {
            let t10 = n_(e10 = r10.next(), r10);
            nc(t10), t10.name && (a10[t10.name] = t10);
          }
          e10 = r10.next();
        }
        return a10;
      }
      function n_(e10, r10) {
        let a10 = {};
        for (; !e9(e10, 0, "EOF"); ) {
          if (e9(e10, 0, "ENDBLK")) {
            for (e10 = r10.next(); !e9(e10, 0, "EOF"); ) {
              if (e9(e10, 100, "AcDbBlockEnd")) return a10;
              e10 = r10.next();
            }
            break;
          }
          switch (e10.code) {
            case 1:
              a10.xrefPath = e10.value;
              break;
            case 2:
              a10.name = e10.value;
              break;
            case 3:
              a10.name2 = e10.value;
              break;
            case 5:
              a10.handle = e10.value;
              break;
            case 8:
              a10.layer = e10.value;
              break;
            case 10:
              a10.position = e5(r10);
              break;
            case 67:
              a10.paperSpace = !!e10.value && 1 == e10.value;
              break;
            case 70:
              0 !== e10.value && (a10.type = e10.value);
              break;
            case 100:
              break;
            case 330:
              a10.ownerHandle = e10.value;
              break;
            case 0:
              a10.entities = nl(e10, r10);
          }
          e10 = r10.next();
        }
        return a10;
      }
      var nF = [{ code: 330, name: "ownerObjectId", parser: ra }, { code: 102, parser: rp }, { code: 102, parser: rp }, { code: 102, parser: rp }, { code: 5, name: "handle", parser: ra }];
      var nk = [{ code: 333, name: "shadePlotId", parser: ra }, { code: 149, name: "imageOriginY", parser: ra }, { code: 148, name: "imageOriginX", parser: ra }, { code: 147, name: "scaleFactor", parser: ra }, { code: 78, name: "shadePlotCustomDPI", parser: ra }, { code: 77, name: "shadePlotResolution", parser: ra }, { code: 76, name: "shadePlotMode", parser: ra }, { code: 75, name: "standardScaleType", parser: ra }, { code: 7, name: "currentStyleSheet", parser: ra }, { code: 74, name: "plotType", parser: ra }, { code: 73, name: "plotRotation", parser: ra }, { code: 72, name: "plotPaperUnit", parser: ra }, { code: 70, name: "layoutFlag", parser: ra }, { code: 143, name: "printScaleDenominator", parser: ra }, { code: 142, name: "printScaleNumerator", parser: ra }, { code: 141, name: "windowAreaYMax", parser: ra }, { code: 140, name: "windowAreaXMax", parser: ra }, { code: 49, name: "windowAreaYMin", parser: ra }, { code: 48, name: "windowAreaXMin", parser: ra }, { code: 47, name: "plotOriginY", parser: ra }, { code: 46, name: "plotOriginX", parser: ra }, { code: 45, name: "paperHeight", parser: ra }, { code: 44, name: "paperWidth", parser: ra }, { code: 43, name: "marginTop", parser: ra }, { code: 42, name: "marginRight", parser: ra }, { code: 41, name: "marginBottom", parser: ra }, { code: 40, name: "marginLeft", parser: ra }, { code: 6, name: "plotViewName", parser: ra }, { code: 4, name: "paperSize", parser: ra }, { code: 2, name: "configName", parser: ra }, { code: 1, name: "pageSetupName", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nF];
      var nw = [{ code: 346, name: "orthographicUcsId", parser: ra }, { code: 345, name: "namedUcsId", parser: ra }, { code: 331, name: "viewportId", parser: ra }, { code: 330, name: "paperSpaceTableId", parser: ra }, { code: 76, name: "orthographicType", parser: ra }, { code: 17, name: "ucsYAxis", parser: rt }, { code: 16, name: "ucsXAxis", parser: rt }, { code: 13, name: "ucsOrigin", parser: rt }, { code: 146, name: "elevation", parser: ra }, { code: 15, name: "maxExtent", parser: rt }, { code: 14, name: "minExtent", parser: rt }, { code: 12, name: "insertionPoint", parser: rt }, { code: 11, name: "maxLimit", parser: rt }, { code: 10, name: "minLimit", parser: rt }, { code: 71, name: "tabOrder", parser: ra }, { code: 70, name: "controlFlag", parser: ra }, { code: 1, name: "layoutName", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nk];
      var nR = [{ code: 3, name: "entries", parser: (e10, r10) => {
        let a10 = { name: e10.value };
        return 350 === (e10 = r10.next()).code ? a10.objectSoftId = e10.value : 360 === e10.code ? a10.objectHardId = e10.value : r10.rewind(), a10;
      }, isMultiple: true }, { code: 281, name: "recordCloneFlag", parser: ra }, { code: 280, name: "isHardOwned", parser: rn }, { code: 100, name: "subclassMarker", parser: ra }, ...nF];
      var nV = [{ code: 40, name: "wcsToOCSTransform", parser: nB }, { code: 40, name: "ocsToWCSTransform", parser: nB }, { code: 41, name: "backClippingDistance", parser: ra }, { code: 73, name: "isBackClipping", parser: rn, pushContext: true }, { code: 40, name: "frontClippingDistance", parser: ra }, { code: 72, name: "isFrontClipping", parser: rn, pushContext: true }, { code: 71, name: "isClipBoundaryDisplayed", parser: rn }, { code: 11, name: "position", parser: rt }, { code: 210, name: "normal", parser: rt }, { code: 10, name: "boundaryVertices", parser: rt, isMultiple: true }, { code: 70, name: "boundaryCount", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, { code: 100 }, ...nF];
      function nB(e10, r10) {
        let a10 = [];
        for (let t10 = 0; t10 < 3 && e9(e10, 40); ++t10) {
          let t11 = [];
          for (let a11 = 0; a11 < 4 && e9(e10, 40); ++a11) t11.push(e10.value), e10 = r10.next();
          a10.push(t11);
        }
        return r10.rewind(), a10;
      }
      var nU = [{ code: 330, name: "imageDefReactorIdSoft", isMultiple: true, parser: ra }, { code: 90, name: "version", parser: ra }, { code: 1, name: "fileName", parser: ra }, { code: 10, name: "size", parser: rt }, { code: 11, name: "sizeOfOnePixel", parser: rt }, { code: 280, name: "isLoaded", parser: ra }, { code: 281, name: "resolutionUnits", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }];
      var nG = [{ code: 179, name: "unknown1", parser: ra }, { code: 170, name: "contentType", parser: ra }, { code: 171, name: "drawMLeaderOrderType", parser: ra }, { code: 172, name: "drawLeaderOrderType", parser: ra }, { code: 90, name: "maxLeaderSegmentPoints", parser: ra }, { code: 40, name: "firstSegmentAngleConstraint", parser: ra }, { code: 41, name: "secondSegmentAngleConstraint", parser: ra }, { code: 173, name: "leaderLineType", parser: ra }, { code: 91, name: "leaderLineColor", parser: ra }, { code: 340, name: "leaderLineTypeId", parser: ra }, { code: 92, name: "leaderLineWeight", parser: ra }, { code: 290, name: "landingEnabled", parser: rn }, { code: 42, name: "landingGap", parser: ra }, { code: 291, name: "doglegEnabled", parser: rn }, { code: 43, name: "doglegLength", parser: ra }, { code: 3, name: "description", parser: ra }, { code: 341, name: "arrowheadId", parser: ra }, { code: 44, name: "arrowheadSize", parser: ra }, { code: 300, name: "defaultMTextContents", parser: ra }, { code: 342, name: "textStyleId", parser: ra }, { code: 174, name: "textLeftAttachmentType", parser: ra }, { code: 175, name: "textAngleType", parser: ra }, { code: 176, name: "textAlignmentType", parser: ra }, { code: 178, name: "textRightAttachmentType", parser: ra }, { code: 93, name: "textColor", parser: ra }, { code: 45, name: "textHeight", parser: ra }, { code: 292, name: "textFrameEnabled", parser: rn }, { code: 297, name: "textAlignAlwaysLeft", parser: rn }, { code: 46, name: "alignSpace", parser: ra }, { code: 343, name: "blockContentId", parser: ra }, { code: 94, name: "blockContentColor", parser: ra }, { code: 47, name: "blockContentScale.x", parser: ra }, { code: 49, name: "blockContentScale.y", parser: ra }, { code: 140, name: "blockContentScale.z", parser: ra }, { code: 293, name: "blockContentScaleEnabled", parser: rn }, { code: 141, name: "blockContentRotation", parser: ra }, { code: 294, name: "blockContentRotationEnabled", parser: rn }, { code: 177, name: "blockContentConnectionType", parser: ra }, { code: 142, name: "scale", parser: ra }, { code: 295, name: "overwritePropertyValue", parser: rn }, { code: 296, name: "annotative", parser: rn }, { code: 143, name: "breakGapSize", parser: ra }, { code: 271, name: "textAttachmentDirection", parser: ra }, { code: 272, name: "bottomTextAttachmentDirection", parser: ra }, { code: 273, name: "topTextAttachmentDirection", parser: ra }, { code: 298, name: "unknown2", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nF];
      function nH(e10, r10, a10) {
        e10.elements || (e10.elements = []);
        let t10 = e10.elements.find((e11) => void 0 === e11[r10]);
        if (t10) {
          t10[r10] = a10;
          return;
        }
        e10.elements.push({ [r10]: a10 });
      }
      var nj = [{ code: 6, parser: function({ value: e10 }, r10, a10) {
        nH(a10, "lineType", e10);
      }, isMultiple: true }, { code: 62, parser: function({ value: e10 }, r10, a10) {
        if (void 0 === a10.fillColorIndex && !a10.elements?.length) {
          a10.fillColorIndex = e10;
          return;
        }
        nH(a10, "colorIndex", e10);
      }, isMultiple: true }, { code: 420, parser: function({ value: e10 }, r10, a10) {
        if (void 0 === a10.fillColor && !a10.elements?.length) {
          a10.fillColor = e10;
          return;
        }
        nH(a10, "color", e10);
      }, isMultiple: true }, { code: 49, parser: function({ value: e10 }, r10, a10) {
        nH(a10, "offset", e10);
      }, isMultiple: true }, { code: 71, name: "elementCount", parser: ra }, { code: 52, name: "endAngle", parser: ra }, { code: 51, name: "startAngle", parser: ra }, { code: 3, name: "description", parser: ra }, { code: 70, name: "flags", parser: ra }, { code: 2, name: "styleName", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nF];
      var nW = [{ code: 340, name: "entityIds", parser: ra, isMultiple: true }, { code: 71, name: "isSelectable", parser: rn }, { code: 70, name: "isUnnamed", parser: rn }, { code: 300, name: "description", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nF];
      var nY = [{ code: 8, name: "layerNames", parser: ra, isMultiple: true }, { code: 100, name: "subclassMarker", parser: ra }, { code: 100, name: "filterSubclassMarker", parser: ra }, ...nF];
      var nX = [{ code: 90, name: "idBufferEntryCounts", parser: ra, isMultiple: true }, { code: 360, name: "idBufferIds", parser: ra, isMultiple: true }, { code: 8, name: "layerNames", parser: ra, isMultiple: true }, { code: 100, name: "subclassMarker", parser: ra }, { code: 40, name: "timeStamp", parser: ra }, { code: 100, name: "indexSubclassMarker", parser: ra }, ...nF];
      var nz = [{ code: 75, name: "hasLastPointRef", parser: rn }, { code: 1, name: "pointRefs", parser: function(e10, r10) {
        let a10 = { className: e10.value };
        for (; ; ) switch ((e10 = r10.next()).code) {
          case 72:
            a10.objectOsnapType = e10.value;
            continue;
          case 331:
            a10.mainObjectId = e10.value;
            continue;
          case 73:
            a10.mainObjectSubentityType = e10.value;
            continue;
          case 91:
            a10.mainObjectGsMarker = e10.value;
            continue;
          case 301:
            a10.mainObjectXrefHandle = e10.value;
            continue;
          case 40:
            a10.nearOsnapGeometryParameter = e10.value;
            continue;
          case 10:
            {
              let e11 = e5(r10);
              a10.osnapPoint = "z" in e11 ? e11 : { ...e11, z: 0 };
            }
            continue;
          case 332:
            a10.intersectionObjectId = e10.value;
            continue;
          case 74:
            a10.intersectionObjectSubentityType = e10.value;
            continue;
          case 92:
            a10.intersectionObjectGsMarker = e10.value;
            continue;
          case 302:
            a10.intersectionObjectXrefHandle = e10.value;
            continue;
          default:
            return r10.rewind(), a10;
        }
      }, isMultiple: true }, { code: 71, name: "rotatedDimensionType", parser: ra }, { code: 70, name: "transSpaceFlag", parser: rn }, { code: 90, name: "associativityFlag", parser: ra }, { code: 330, name: "dimensionObjectId", parser: ra }, { code: 100, name: "subclassMarker", parser: ra }, ...nF];
      var nK = { LAYOUT: nw, PLOTSETTINGS: nk, DICTIONARY: nR, SPATIAL_FILTER: nV, IMAGEDEF: nU, MLEADERSTYLE: nG, MLINESTYLE: nj, GROUP: nW, LAYER_FILTER: nY, LAYER_INDEX: nX, DIMASSOC: nz };
      function nZ(e10, r10) {
        let a10 = [];
        for (; 0 !== e10.code || !["EOF", "ENDSEC"].includes(e10.value); ) {
          let t10 = e10.value, n10 = nK[t10];
          if (0 === e10.code && n10?.length) {
            let o2 = e8(n10), s2 = { name: t10 };
            o2(e10 = r10.next(), r10, s2) ? (a10.push(s2), e10 = r10.peek()) : e10 = r10.next();
          } else e10 = r10.next();
        }
        return { byName: rZ(a10, ({ name: e11 }) => e11) };
      }
      var n$ = new Uint8Array([...new TextEncoder().encode("AutoCAD Binary DXF\r\n"), 26, 0]);
      var nJ = new Set(n8(290, 300));
      var nq = /* @__PURE__ */ new Set([...n8(60, 80), ...n8(170, 180), ...n8(270, 290), ...n8(370, 390), ...n8(400, 410), ...n8(1060, 1071)]);
      var nQ = /* @__PURE__ */ new Set([...n8(90, 100), ...n8(420, 430), ...n8(440, 460), 1071]);
      var n0 = new Set(n8(160, 170));
      var n1 = /* @__PURE__ */ new Set([...n8(10, 60), ...n8(110, 150), ...n8(210, 240), ...n8(460, 470), ...n8(1010, 1060)]);
      var n2 = /* @__PURE__ */ new Set([...n8(310, 320), 1004]);
      function n4(e10) {
        if (e10.length < n$.length) return false;
        for (let r10 = 0; r10 < n$.length; r10++) if (e10[r10] !== n$[r10]) return false;
        return true;
      }
      function n3(e10) {
        return (65279 === e10.charCodeAt(0) ? e10.slice(1) : e10).startsWith("AutoCAD Binary DXF");
      }
      function n7(e10, r10 = {}) {
        if (!n4(e10)) throw Error("Not a binary DXF file.");
        let { dxfVersion: a10, encoding: t10, r12: n10 } = (function(e11, r11, a11) {
          let t11, n11 = !(function(e12) {
            let r12 = n$.length;
            return e12.length < r12 + 9 || (0 === e12[r12] && 0 === e12[r12 + 1] ? "SECTION" === oe(e12.subarray(r12 + 2, r12 + 9)) : 0 !== e12[r12] || "SECTION" !== oe(e12.subarray(r12 + 1, r12 + 8)));
          })(e11), o3 = new DataView(e11.buffer, e11.byteOffset, e11.byteLength), s3 = n6(a11), i3 = "AC1009", c3 = r11, d2 = n$.length, l2 = Math.min(e11.length, d2 + 8192);
          for (; d2 < l2; ) {
            let [r12, a12] = n9(e11, d2, n11), [l3, p2] = n5(e11, o3, a12, r12, c3, s3);
            if (9 === r12 && "$ACADVER" === l3) {
              let [r13, a13] = n9(e11, p2, n11), [t12, c4] = n5(e11, o3, a13, r13, "utf-8", s3);
              1 === r13 && (i3 = t12), d2 = c4;
              continue;
            }
            if (9 === r12 && "$DWGCODEPAGE" === l3) {
              let [r13, a13] = n9(e11, p2, n11), [i4, c4] = n5(e11, o3, a13, r13, "ascii", s3);
              (3 === r13 || 1 === r13) && (t11 = i4), d2 = c4;
              continue;
            }
            if (d2 = p2, 0 === r12 && ("ENDSEC" === l3 || "EOF" === l3)) break;
          }
          return i3 >= "AC1021" ? c3 = "utf-8" : t11 && (c3 = (function(e12) {
            let r12 = /^ANSI_(\d+)$/i.exec(e12);
            if (!r12) return;
            let a12 = r12[1];
            return "1252" === a12 ? "windows-1252" : "949" === a12 ? "euc-kr" : `windows-${a12}`;
          })(t11) ?? r11), { dxfVersion: i3, encoding: c3, r12: n11 };
        })(e10, r10.encoding ?? "windows-1252", r10.encodingFailureFatal ?? false), o2 = [], s2 = new DataView(e10.buffer, e10.byteOffset, e10.byteLength), i2 = n6(r10.encodingFailureFatal ?? false), c2 = n$.length;
        for (; c2 < e10.length; ) {
          let [r11, a11] = n9(e10, c2, n10), [d2, l2] = n5(e10, s2, c2 = a11, r11, t10, i2);
          if (c2 = l2, o2.push(String(r11), d2), 0 === r11 && "EOF" === d2) break;
        }
        if (o2.length < 2 || "EOF" !== o2[o2.length - 1]) throw Error(`Binary DXF ended without EOF group (version ${a10}, offset ${c2}).`);
        return o2;
      }
      function n9(e10, r10, a10) {
        if (a10) {
          let a11 = e10[r10];
          return r10 += 1, 255 === a11 && (a11 = e10[r10] | e10[r10 + 1] << 8, r10 += 2), [a11, r10];
        }
        return [e10[r10] | e10[r10 + 1] << 8, r10 + 2];
      }
      function n5(e10, r10, a10, t10, n10, o2) {
        var s2, i2;
        let c2;
        if (n2.has(t10)) {
          let r11 = e10[a10];
          a10 += 1;
          let t11 = e10.subarray(a10, a10 + r11);
          return a10 += r11, [(function(e11) {
            let r12 = "";
            for (let a11 = 0; a11 < e11.length; a11++) r12 += e11[a11].toString(16).padStart(2, "0");
            return r12;
          })(t11), a10];
        }
        if (nJ.has(t10)) return [0 !== e10[a10] ? "1" : "0", a10 + 1];
        if (nq.has(t10)) return [String(r10.getInt16(a10, true)), a10 + 2];
        if (nQ.has(t10)) return [String(r10.getInt32(a10, true)), a10 + 4];
        if (n0.has(t10)) return [String(Number(r10.getBigInt64(a10, true))), a10 + 8];
        if (n1.has(t10)) return [String(r10.getFloat64(a10, true)), a10 + 8];
        let d2 = a10, l2 = d2;
        for (; l2 < e10.length && 0 !== e10[l2]; ) l2++;
        return [(s2 = o2, i2 = n10, (c2 = s2.byEncoding.get(i2)) || (c2 = new TextDecoder(i2, { fatal: s2.fatal }), s2.byEncoding.set(i2, c2)), c2).decode(e10.subarray(d2, l2)), l2 + 1];
      }
      function n6(e10) {
        return { fatal: e10, byEncoding: /* @__PURE__ */ new Map() };
      }
      function n8(e10, r10) {
        let a10 = [];
        for (let t10 = e10; t10 < r10; t10++) a10.push(t10);
        return a10;
      }
      function oe(e10) {
        return new TextDecoder("ascii").decode(e10);
      }
      function or(e10) {
        if (n3(65279 === e10.charCodeAt(0) ? e10.slice(1) : e10)) throw Error("Binary DXF cannot be parsed from a text string. Read the file as ArrayBuffer/Uint8Array and use DxfParser.parseBuffer() instead.");
        return (65279 === e10.charCodeAt(0) ? e10.slice(1) : e10).split(/\r\n|\r|\n/g);
      }
      function oa(e10, r10 = {}) {
        return n4(e10) ? n7(e10, { encoding: r10.encoding, encodingFailureFatal: r10.encodingFailureFatal }) : or(new TextDecoder(r10.encoding ?? "utf-8", { fatal: r10.encodingFailureFatal ?? false }).decode(e10));
      }
      function ot(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var on = class {
        constructor() {
          ot(this, "encoding", "utf-8"), ot(this, "encodingFailureFatal", false), ot(this, "thumbnailImageFormat", "base64");
        }
      };
      var oo = class extends EventTarget {
        parseSync(e10, r10 = false) {
          return this.parseLines(or(e10), r10);
        }
        parseBuffer(e10, r10 = false) {
          return this.parseLines(oa(e10, { encoding: this._options.encoding, encodingFailureFatal: this._options.encodingFailureFatal }), r10);
        }
        parseStream(e10) {
          let r10 = [], a10 = this;
          return new Promise((t10, n10) => {
            e10.on("data", (e11) => {
              "string" == typeof e11 ? r10.push(new TextEncoder().encode(e11)) : r10.push(e11);
            }), e10.on("end", () => {
              try {
                let e11 = r10.reduce((e12, r11) => e12 + r11.length, 0), n11 = new Uint8Array(e11), o2 = 0;
                for (let e12 of r10) n11.set(e12, o2), o2 += e12.length;
                t10(a10.parseBuffer(n11));
              } catch (e11) {
                n10(e11);
              }
            }), e10.on("error", (e11) => {
              n10(e11);
            });
          });
        }
        async parseFromUrl(e10, r10) {
          let a10 = await fetch(e10, r10);
          if (!a10.ok) throw Error(`Failed to fetch DXF: ${a10.status} ${a10.statusText}`);
          let t10 = await a10.arrayBuffer();
          if (0 === t10.byteLength) throw Error(`Failed to fetch DXF: empty response body from ${e10}`);
          return this.parseBuffer(new Uint8Array(t10));
        }
        parseLines(e10, r10 = false) {
          let a10 = new nu(e10, r10);
          if (!a10.hasNext()) throw Error("Empty file");
          return this.parseAll(a10);
        }
        parseAll(e10) {
          let r10 = { header: {}, blocks: {}, entities: [], tables: {}, objects: { byName: {}, byTree: void 0 } }, a10 = e10.next();
          for (; !e9(a10, 0, "EOF"); ) e9(a10, 0, "SECTION") && (e9(a10 = e10.next(), 2, "HEADER") ? r10.header = nf(a10 = e10.next(), e10) : e9(a10, 2, "CLASSES") ? rd(a10 = e10.next(), e10, r10) : e9(a10, 2, "BLOCKS") ? r10.blocks = nM(a10 = e10.next(), e10) : e9(a10, 2, "ENTITIES") ? r10.entities = nl(a10 = e10.next(), e10) : e9(a10, 2, "TABLES") ? r10.tables = nv(a10 = e10.next(), e10) : e9(a10, 2, "OBJECTS") ? r10.objects = nZ(a10 = e10.next(), e10) : e9(a10, 2, "THUMBNAILIMAGE") && (r10.thumbnailImage = (function(e11, r11, a11 = "base64") {
            let t10, n10 = "", o2 = 0;
            for (; !e9(e11, 0, "EOF") && !e9(e11, 0, "ENDSEC"); ) 90 === e11.code ? o2 = e11.value : 310 === e11.code && (n10 += e11.value), e11 = r11.next();
            if ("hex" === a11) t10 = n10;
            else {
              let e12 = Buffer.from(n10, "hex");
              t10 = "buffer" === a11 ? e12 : e12.toString("base64");
            }
            return { size: o2, data: t10 };
          })(a10 = e10.next(), e10, this._options.thumbnailImageFormat))), a10 = e10.next();
          return r10;
        }
        constructor(e10 = {}) {
          super(), ot(this, "_options", void 0);
          let r10 = new on();
          this._options = Object.assign(r10, e10);
        }
      };
      var os = [0, 16711680, 16776960, 65280, 65535, 255, 16711935, 16777215, 8421504, 12632256, 16711680, 16744319, 13369344, 13395558, 10027008, 10046540, 8323072, 8339263, 4980736, 4990502, 16727808, 16752511, 13382400, 13401958, 10036736, 10051404, 8331008, 8343359, 4985600, 4992806, 16744192, 16760703, 13395456, 13408614, 10046464, 10056268, 8339200, 8347455, 4990464, 4995366, 16760576, 16768895, 13408512, 13415014, 10056192, 10061132, 8347392, 8351551, 4995328, 4997670, 16776960, 16777087, 13421568, 13421670, 10000384, 10000460, 8355584, 8355647, 5000192, 5000230, 12582656, 14679935, 10079232, 11717734, 7510016, 8755276, 6258432, 7307071, 3755008, 4344870, 8388352, 12582783, 6736896, 10079334, 5019648, 7510092, 4161280, 6258495, 2509824, 3755046, 4194048, 10485631, 3394560, 8375398, 2529280, 6264908, 2064128, 5209919, 1264640, 3099686, 65280, 8388479, 52224, 6736998, 38912, 5019724, 32512, 4161343, 19456, 2509862, 65343, 8388511, 52275, 6737023, 38950, 5019743, 32543, 4161359, 19475, 2509871, 65407, 8388543, 52326, 6737049, 38988, 5019762, 32575, 4161375, 19494, 2509881, 65471, 8388575, 52377, 6737074, 39026, 5019781, 32607, 4161391, 19513, 2509890, 65535, 8388607, 52428, 6737100, 39064, 5019800, 32639, 4161407, 19532, 2509900, 49151, 8380415, 39372, 6730444, 29336, 5014936, 24447, 4157311, 14668, 2507340, 32767, 8372223, 26316, 6724044, 19608, 5010072, 16255, 4153215, 9804, 2505036, 16383, 8364031, 13260, 6717388, 9880, 5005208, 8063, 4149119, 4940, 2502476, 255, 8355839, 204, 6710988, 152, 5000344, 127, 4145023, 76, 2500172, 4129023, 10452991, 3342540, 8349388, 2490520, 6245528, 2031743, 5193599, 1245260, 3089996, 8323327, 12550143, 6684876, 10053324, 4980888, 7490712, 4128895, 6242175, 2490444, 3745356, 12517631, 14647295, 10027212, 11691724, 7471256, 8735896, 6226047, 7290751, 3735628, 4335180, 16711935, 16744447, 13369548, 13395660, 9961624, 9981080, 8323199, 8339327, 4980812, 4990540, 16711871, 16744415, 13369497, 13395634, 9961586, 9981061, 8323167, 8339311, 4980793, 4990530, 16711807, 16744383, 13369446, 13395609, 9961548, 9981042, 8323135, 8339295, 4980774, 4990521, 16711743, 16744351, 13369395, 13395583, 9961510, 9981023, 8323103, 8339279, 4980755, 4990511, 3355443, 5987163, 8684676, 11382189, 14079702, 16777215];
      var oi = ((eu = {})[eu.NOT_APPLICABLE = 0] = "NOT_APPLICABLE", eu[eu.KEEP_EXISTING = 1] = "KEEP_EXISTING", eu[eu.USE_CLONE = 2] = "USE_CLONE", eu[eu.XREF_VALUE_NAME = 3] = "XREF_VALUE_NAME", eu[eu.VALUE_NAME = 4] = "VALUE_NAME", eu[eu.UNMANGLE_NAME = 5] = "UNMANGLE_NAME", eu);
      var oc = ((em = {})[em.NOUNIT = 0] = "NOUNIT", em[em.CENTIMETERS = 2] = "CENTIMETERS", em[em.INCH = 5] = "INCH", em);
      var od = ((ef = {})[ef.PSLTSCALE = 1] = "PSLTSCALE", ef[ef.LIMCHECK = 2] = "LIMCHECK", ef);
      var ol = ((eh = {})[eh.INCHES = 0] = "INCHES", eh[eh.MILLIMETERS = 1] = "MILLIMETERS", eh[eh.PIXELS = 2] = "PIXELS", eh);
      var op = ((eE = {})[eE.LAST_SCREEN_DISPLAY = 0] = "LAST_SCREEN_DISPLAY", eE[eE.DRAWING_EXTENTS = 1] = "DRAWING_EXTENTS", eE[eE.DRAWING_LIMITS = 2] = "DRAWING_LIMITS", eE[eE.VIEW_SPECIFIED = 3] = "VIEW_SPECIFIED", eE[eE.WINDOW_SPECIFIED = 4] = "WINDOW_SPECIFIED", eE[eE.LAYOUT_INFORMATION = 5] = "LAYOUT_INFORMATION", eE);
      var ou = ((eb = {})[eb.AS_DISPLAYED = 0] = "AS_DISPLAYED", eb[eb.WIREFRAME = 1] = "WIREFRAME", eb[eb.HIDDEN = 2] = "HIDDEN", eb[eb.RENDERED = 3] = "RENDERED", eb);
      var om = ((ex = {})[ex.DRAFT = 0] = "DRAFT", ex[ex.PREVIEW = 1] = "PREVIEW", ex[ex.NORMAL = 2] = "NORMAL", ex[ex.PRESENTATION = 3] = "PRESENTATION", ex[ex.MAXIMUM = 4] = "MAXIMUM", ex[ex.CUSTOM = 5] = "CUSTOM", ex);
      var of = [{ code: 280, name: "cloneFlag", parser(e10, r10, a10) {
        var t10;
        let n10 = e10.value;
        for (e10 = r10.next(), a10.data = []; 1 <= (t10 = e10.code) && t10 <= 369 && 5 !== t10 && 105 !== t10; ) a10.data.push(e10), e10 = r10.next();
        return r10.rewind(), n10;
      } }, { code: 100, name: "subclassMarker", parser: ra }, ...nF];
      var oh = ((eg = {})[eg.NONE = 0] = "NONE", eg[eg.AbsoluteRotation = 1] = "AbsoluteRotation", eg[eg.TextEmbedded = 2] = "TextEmbedded", eg[eg.ShapeEmbedded = 4] = "ShapeEmbedded", eg);
      var oE = ((eI = {})[eI.PaperSpace = 1] = "PaperSpace", eI);
      var ob = ((ey = {})[ey.XrefDependent = 16] = "XrefDependent", ey[ey.XrefResolved = 32] = "XrefResolved", ey[ey.Referenced = 64] = "Referenced", ey);
      var ox = ((eD = {})[eD.Off = 0] = "Off", eD[eD.Perspective = 1] = "Perspective", eD[eD.ClipFront = 2] = "ClipFront", eD[eD.ClipBack = 4] = "ClipBack", eD[eD.UcsFollow = 8] = "UcsFollow", eD[eD.ClipFrontByFrontZ = 16] = "ClipFrontByFrontZ", eD);
      function og(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var oI = class {
        parseStart(e10) {
          this.startCode = e10.code;
        }
        setPoint(e10) {
          if (this.code = e10.code, this.value = e10.value, this.startCode === this.code && (this.x = this.value), this.startCode === this.code + 10) this.y = this.value;
          else {
            let e11 = { x: this.x ?? 0, y: this.y ?? 0, z: this.z ?? 0 };
            return this.reset(), e11;
          }
          if (this.startCode === this.code + 20) this.z = this.value;
          else {
            let e11 = { x: this.x ?? 0, y: this.y ?? 0, z: this.z ?? 0 };
            return this.reset(), e11;
          }
        }
        reset() {
          this.x = void 0, this.y = void 0, this.z = void 0;
        }
        constructor() {
          og(this, "point", {}), og(this, "startCode", 0), og(this, "code", 0), og(this, "value", 0), og(this, "x", void 0), og(this, "y", void 0), og(this, "z", void 0);
        }
      };
      function oy(e10, r10, a10) {
        return r10 in e10 ? Object.defineProperty(e10, r10, { value: a10, enumerable: true, configurable: true, writable: true }) : e10[r10] = a10, e10;
      }
      var oD = class {
        constructor() {
          oy(this, "encoding", "utf-8"), oy(this, "encodingFailureFatal", false);
        }
      };
      var oT = class extends Error {
        constructor(e10, r10, a10) {
          let t10 = `[Line ${r10}]: ${e10}`;
          a10?.cause && (t10 += `
Caused by ${a10.cause.toString()}
${a10.cause.stack}`), super(t10), oy(this, "line", void 0), this.line = r10;
        }
      };
      var oS = class extends EventTarget {
        Feed(e10, r10 = false) {
          let a10 = this._decoder.decode(e10 ?? void 0, { stream: !r10 });
          this.FeedString(a10, r10);
        }
        FeedString(e10, r10 = false) {
          if (this._finalChunkSeen) throw Error("Data fed after final chunk processed");
          r10 && (this._finalChunkSeen = true), this._curChunk += e10, this._ProcessCurChunk(), r10 && this._Finalize();
        }
        _Finalize() {
        }
        async FeedFile(e10, r10) {
          let a10 = e10.byteLength;
          for (let t10 = 0; t10 < a10; t10 += 65536) {
            r10?.throwIfAborted();
            let n10 = Math.min(a10 - t10, 65536), o2 = await e10.slice(t10, t10 + n10);
            this.Feed(o2, t10 + n10 >= a10);
          }
        }
        _ProcessCurChunk() {
          for (let e10 of this._ConsumeCurChunkLines()) if (this._ProcessLine(e10), this._curLineNum++, !this._eof && "HEADER" === this._curSection) {
            let e11 = this._curValue.value;
            9 === this._curValue.code ? this._currVarName = e11 : 10 === this._curValue.code ? this._pointParser.parseStart(this._curValue) : this._pointParser.startCode === this._curValue.code || this._pointParser.startCode + 10 === this._curValue.code || this._pointParser.startCode + 20 === this._curValue.code ? e11 = this._pointParser.setPoint(this._curValue) : this._currVarName && (this.dxf.header[this._currVarName] = e11);
          }
        }
        *_ConsumeCurChunkLines() {
          let e10 = 0, r10 = this._curChunk.length;
          for (; e10 < r10; ) {
            let a10 = this._curChunk.indexOf("\r", e10), t10 = 0;
            if (a10 >= 0 ? (t10 = a10 + 1) < r10 && "\n" == this._curChunk.charAt(t10) && t10++ : (a10 = this._curChunk.indexOf("\n", e10)) >= 0 && (t10 = a10 + 1), a10 < 0) break;
            yield this._curChunk.substring(e10, a10), e10 = t10;
          }
          0 != e10 && (this._curChunk = this._curChunk.substring(e10));
        }
        _ProcessLine(e10) {
          if (null === this._curGroupCode) {
            let r11 = e10.trim();
            this._curGroupCode = parseInt(r11), isNaN(this._curGroupCode) && this._Error("Bad group code: " + r11);
            return;
          }
          let r10 = new oO(this._curGroupCode, e10);
          if (!e9(r10, 0, "EOF")) {
            switch (r10.value) {
              case "SECTION":
                this._curSection = "SECTION";
                break;
              case "HEADER":
                this._curSection = "HEADER";
                break;
              case "BLOCKS":
                this._curSection = "BLOCKS";
                break;
              case "ENTITIES":
                this._curSection = "ENTITIES";
                break;
              case "TABLES":
                this._curSection = "TABLES";
                break;
              case "OBJECTS":
                this._curSection = "OBJECTS";
            }
            this._eof = false;
          }
          e9(r10, 0, "EOF") && (this._eof = true), this._curValue = r10, this._curGroupCode = null;
        }
        _Error(e10, r10 = null) {
          let a10;
          throw r10 && (a10 = { cause: r10 }), new oT(e10, this._curLineNum, a10);
        }
        constructor(e10 = new oD()) {
          super(), oy(this, "dxf", { header: {}, blocks: {}, entities: [], tables: {}, objects: { byName: {}, byTree: void 0 } }), oy(this, "_decoder", void 0), oy(this, "_pointParser", void 0), oy(this, "_finalChunkSeen", false), oy(this, "_curChunk", ""), oy(this, "_curGroupCode", null), oy(this, "_curLineNum", 1), oy(this, "_eof", false), oy(this, "_curValue", { code: 0, value: 0 }), oy(this, "_curSection", ""), oy(this, "_currVarName", ""), this._decoder = new TextDecoder(e10.encoding, { fatal: e10.encodingFailureFatal }), this._pointParser = new oI();
        }
      };
      var oO = class {
        constructor(e10, r10) {
          oy(this, "code", void 0), oy(this, "value", void 0), this.code = e10, this.value = nm(e10, r10);
        }
      };
      var oA = false;
      exports.Abort = e6, exports.AcadProxyEntityClassId = rE, exports.AcadProxyEntityParser = rh, exports.AcadProxyOriginalDataFormat = rb, exports.AlignedDimensionSnippets = rL, exports.AngularDimensionSnippets = rN, exports.AppIdTableParserSnippets = nE, exports.ArcDimensionEntitySnippet = rF, exports.ArcDimensionParser = rk, exports.ArcEntityParser = rS, exports.ArcSymbolType = rO, exports.AttDefEntityParser = rK, exports.AttDefMTextFlag = rR, exports.AttachmentPoint = eC, exports.AttenuationType = aq, exports.AttributeEntityParser = r9, exports.AttributeFlag = rw, exports.BINARY_DXF_SENTINEL = n$, exports.BlockTypeFlag = eT, exports.BodyEntityParser = r8, exports.BoundaryPathEdgeType = eK, exports.BoundaryPathTypeFlag = ez, exports.CircleEntityParser = at, exports.CircularEdgeSnippets = af, exports.ColorCode = eS, exports.CommonBoundaryPathDataSnippets = au, exports.CommonDimensionSnippets = rC, exports.CommonEntitySnippets = rg, exports.CommonObjectSnippets = nF, exports.CommonTableEntryParserSnippets = nh, exports.DefaultDxfHeaderVariables = e$, exports.DefaultLightingType = e4, exports.DefaultShapeEntity = tB, exports.DefaultTextEntity = rH, exports.DictionarySnippets = nR, exports.DimAssocSnippets = nz, exports.DimStyleVariablesSchema = rA, exports.DimensionAngularUnit = eB, exports.DimensionFractionFormat = eR, exports.DimensionParser = r_, exports.DimensionSnippets = rM, exports.DimensionTextFill = ew, exports.DimensionTextFit = ev, exports.DimensionTextHorizontal = eF, exports.DimensionTextLineSpacing = eL, exports.DimensionTextMoveRule = eP, exports.DimensionTextVertical = eN, exports.DimensionToleranceTextVertical = ek, exports.DimensionType = eA, exports.DimensionUnit = eV, exports.DimensionZeroSuppression = eM, exports.DimensionZeroSuppressionAngular = e_, exports.DxfArrayScanner = nu, exports.DxfClassParserSnippets = rs, exports.DxfClassesParserSnippets = rc, exports.DxfParser = oo, exports.DxfParserOptions = on, exports.DxfParsingError = oT, exports.DxfStreamParser = oS, exports.DxfStreamParserOptions = oD, exports.EdgeBoundaryPathDataSnippets = ax, exports.EllipseEdgeSnippets = ah, exports.EllipseEntityParser = ai, exports.FaceEdgeInvisibility = ap, exports.FaceEntityParser = al, exports.GroupSnippets = nW, exports.HatchAssociativity = eG, exports.HatchBoundaryAnnotation = eW, exports.HatchEntityParser = aC, exports.HatchGradientColorFlag = eX, exports.HatchGradientFlag = eY, exports.HatchPatternType = ej, exports.HatchSolidFill = eU, exports.HatchStyle = eH, exports.Identity = ra, exports.ImageClipMode = aF, exports.ImageClippingBoundaryType = a_, exports.ImageDefSnippets = nU, exports.ImageDisplayFlag = nt, exports.ImageEntityParser = av, exports.ImageFlags = aM, exports.ImageResolutionUnits = oc, exports.InsertEntityParser = aV, exports.LWPolylineFlag = a3, exports.LWPolylineParser = a4, exports.LayerFilterSnippets = nY, exports.LayerIndexSnippets = nX, exports.LayoutControlFlag = od, exports.LayoutSnippets = nw, exports.LeaderCreationFlag = aj, exports.LeaderEntityParser = aH, exports.LightEntityParser = a$, exports.LightEntitySnippet = aZ, exports.LightType = aJ, exports.LineEdgeSnippets = am, exports.LineEntityParser = az, exports.LineTypeElementType = oh, exports.MLeaderStyleSnippets = nG, exports.MLineDXFEntitySnippet = tr, exports.MLineElementParser = a8, exports.MLineEntityParser = ta, exports.MLineFlags = tn, exports.MLineJustification = tt, exports.MLineSegmentParser = te, exports.MLineStyleSnippets = nj, exports.MTextDrawingDirection = to, exports.MTextEntityParser = r2, exports.MTextEntityParserSnippets = r1, exports.Measurement = eq, exports.MeshEntityParser = a5, exports.MultiLeaderEntityParser = tm, exports.ObscuredLineTypes = eZ, exports.OrdinateDimensionSnippets = rP, exports.OrthographicType = e2, exports.PlotPaperUnit = ol, exports.PlotSettingsSnippets = nk, exports.PlotStyleType = e3, exports.PlotType = op, exports.PointEntityParser = tb, exports.PointParser = rt, exports.PolylineFlag = tA, exports.PolylineParser = tO, exports.PolylineSnippets = ag, exports.ProxyCapabilityFlag = e7, exports.RadialDimensionSnippets = rv, exports.RayParser = tP, exports.RecordCloneFlag = oi, exports.RegionEntityParser = t_, exports.RenderMode = e0, exports.ReservedLineweight = eJ, exports.SPLINE_SUBDIVISION = 4, exports.SectionEntityParser = tR, exports.ShadePlotMode = ou, exports.ShadePlotResolution = om, exports.ShadowMode = rx, exports.ShadowType = rl, exports.ShapeEntityParser = tG, exports.ShapeEntityParserSnippets = tU, exports.SmoothType = tC, exports.Solid3DEntityParser = tK, exports.SolidEntityParser = tY, exports.SpatialFilterSnippets = nV, exports.SplineEdgeSnippets = aE, exports.SplineEntityParser = tq, exports.SplineFlag = tQ, exports.SunEntityParser = t2, exports.SunEntityParserSnippets = t1, exports.TESSELLATION_ANGLE = eO, exports.TableEntryDependencyFlag = ob, exports.TextEntityParser = rW, exports.TextEntityParserSnippets = rj, exports.TextGenerationFlag = rV, exports.TextHorizontalAlign = rB, exports.TextVerticalAlign = rU, exports.ToBoolean = rn, exports.ToleranceEntityParser = t7, exports.Trim = ro, exports.UCSPerViewport = e1, exports.UcsTableEntryParserSnippets = nS, exports.UndeterminedBlockColor = -1, exports.VertexFlag = t9, exports.VertexParser = ty, exports.ViewFlag = oE, exports.ViewMode = ox, exports.ViewTableParserSnippets = nA, exports.ViewportParser = t6, exports.ViewportStatusFlag = eQ, exports.WipeoutEntityParser = na, exports.XDataParserSnippets = ru, exports.XLineEntityParser = ns, exports.XRecordDXFObjectSnippet = of, exports.asciiDxfToLines = or, exports.binaryDxfToLines = n7, exports.classify = rZ, exports.createLongStringSnippet = rI, exports.createParser = e8, exports.default = oo, exports.disableSelectiveLog = function() {
        oA = false;
      }, exports.dxfInputToLines = oa, exports.enableSelectiveLog = function() {
        oA = true;
      }, exports.ensureHandle = nc, exports.ensurePoint3D = rJ, exports.generateIntegers = r$, exports.getAcadColor = function(e10) {
        return os[e10];
      }, exports.getObjectByPath = re, exports.isBinaryDxf = n4, exports.isBinaryDxfText = n3, exports.isMatched = e9, exports.parseAppIdTableEntry = nb, exports.parseBlock = n_, exports.parseBlockRecordTable = nx, exports.parseBlocks = nM, exports.parseBoundaryPathData = aI, exports.parseDimStyle = ng, exports.parseDxfClass = ri, exports.parseDxfClasses = rd, exports.parseEntities = nl, exports.parseExtensions = rp, exports.parseGroupValue = nm, exports.parseHeader = nf, exports.parseLTypeTable = nD, exports.parseLayerTable = nI, exports.parseObjects = nZ, exports.parsePatternData = aT, exports.parsePoint = e5, exports.parseStyleTable = nT, exports.parseTables = nv, exports.parseUcsTableEntry = nO, exports.parseVPortTable = nL, exports.parseViewTableEntry = nC, exports.parseXData = rf, exports.selectiveLog = function(e10, r10 = "log") {
        oA && console[r10](e10);
      }, exports.skipEmbeddedObject = rq;
    }
  });

  // node_modules/qrcode/lib/can-promise.js
  var require_can_promise = __commonJS({
    "node_modules/qrcode/lib/can-promise.js"(exports, module) {
      module.exports = function() {
        return typeof Promise === "function" && Promise.prototype && Promise.prototype.then;
      };
    }
  });

  // node_modules/qrcode/lib/core/utils.js
  var require_utils = __commonJS({
    "node_modules/qrcode/lib/core/utils.js"(exports) {
      var toSJISFunction;
      var CODEWORDS_COUNT = [
        0,
        // Not used
        26,
        44,
        70,
        100,
        134,
        172,
        196,
        242,
        292,
        346,
        404,
        466,
        532,
        581,
        655,
        733,
        815,
        901,
        991,
        1085,
        1156,
        1258,
        1364,
        1474,
        1588,
        1706,
        1828,
        1921,
        2051,
        2185,
        2323,
        2465,
        2611,
        2761,
        2876,
        3034,
        3196,
        3362,
        3532,
        3706
      ];
      exports.getSymbolSize = function getSymbolSize(version) {
        if (!version) throw new Error('"version" cannot be null or undefined');
        if (version < 1 || version > 40) throw new Error('"version" should be in range from 1 to 40');
        return version * 4 + 17;
      };
      exports.getSymbolTotalCodewords = function getSymbolTotalCodewords(version) {
        return CODEWORDS_COUNT[version];
      };
      exports.getBCHDigit = function(data) {
        let digit = 0;
        while (data !== 0) {
          digit++;
          data >>>= 1;
        }
        return digit;
      };
      exports.setToSJISFunction = function setToSJISFunction(f) {
        if (typeof f !== "function") {
          throw new Error('"toSJISFunc" is not a valid function.');
        }
        toSJISFunction = f;
      };
      exports.isKanjiModeEnabled = function() {
        return typeof toSJISFunction !== "undefined";
      };
      exports.toSJIS = function toSJIS(kanji) {
        return toSJISFunction(kanji);
      };
    }
  });

  // node_modules/qrcode/lib/core/error-correction-level.js
  var require_error_correction_level = __commonJS({
    "node_modules/qrcode/lib/core/error-correction-level.js"(exports) {
      exports.L = { bit: 1 };
      exports.M = { bit: 0 };
      exports.Q = { bit: 3 };
      exports.H = { bit: 2 };
      function fromString(string) {
        if (typeof string !== "string") {
          throw new Error("Param is not a string");
        }
        const lcStr = string.toLowerCase();
        switch (lcStr) {
          case "l":
          case "low":
            return exports.L;
          case "m":
          case "medium":
            return exports.M;
          case "q":
          case "quartile":
            return exports.Q;
          case "h":
          case "high":
            return exports.H;
          default:
            throw new Error("Unknown EC Level: " + string);
        }
      }
      exports.isValid = function isValid(level) {
        return level && typeof level.bit !== "undefined" && level.bit >= 0 && level.bit < 4;
      };
      exports.from = function from(value, defaultValue) {
        if (exports.isValid(value)) {
          return value;
        }
        try {
          return fromString(value);
        } catch (e) {
          return defaultValue;
        }
      };
    }
  });

  // node_modules/qrcode/lib/core/bit-buffer.js
  var require_bit_buffer = __commonJS({
    "node_modules/qrcode/lib/core/bit-buffer.js"(exports, module) {
      function BitBuffer() {
        this.buffer = [];
        this.length = 0;
      }
      BitBuffer.prototype = {
        get: function(index) {
          const bufIndex = Math.floor(index / 8);
          return (this.buffer[bufIndex] >>> 7 - index % 8 & 1) === 1;
        },
        put: function(num, length) {
          for (let i = 0; i < length; i++) {
            this.putBit((num >>> length - i - 1 & 1) === 1);
          }
        },
        getLengthInBits: function() {
          return this.length;
        },
        putBit: function(bit) {
          const bufIndex = Math.floor(this.length / 8);
          if (this.buffer.length <= bufIndex) {
            this.buffer.push(0);
          }
          if (bit) {
            this.buffer[bufIndex] |= 128 >>> this.length % 8;
          }
          this.length++;
        }
      };
      module.exports = BitBuffer;
    }
  });

  // node_modules/qrcode/lib/core/bit-matrix.js
  var require_bit_matrix = __commonJS({
    "node_modules/qrcode/lib/core/bit-matrix.js"(exports, module) {
      function BitMatrix(size) {
        if (!size || size < 1) {
          throw new Error("BitMatrix size must be defined and greater than 0");
        }
        this.size = size;
        this.data = new Uint8Array(size * size);
        this.reservedBit = new Uint8Array(size * size);
      }
      BitMatrix.prototype.set = function(row, col, value, reserved) {
        const index = row * this.size + col;
        this.data[index] = value;
        if (reserved) this.reservedBit[index] = true;
      };
      BitMatrix.prototype.get = function(row, col) {
        return this.data[row * this.size + col];
      };
      BitMatrix.prototype.xor = function(row, col, value) {
        this.data[row * this.size + col] ^= value;
      };
      BitMatrix.prototype.isReserved = function(row, col) {
        return this.reservedBit[row * this.size + col];
      };
      module.exports = BitMatrix;
    }
  });

  // node_modules/qrcode/lib/core/alignment-pattern.js
  var require_alignment_pattern = __commonJS({
    "node_modules/qrcode/lib/core/alignment-pattern.js"(exports) {
      var getSymbolSize = require_utils().getSymbolSize;
      exports.getRowColCoords = function getRowColCoords(version) {
        if (version === 1) return [];
        const posCount = Math.floor(version / 7) + 2;
        const size = getSymbolSize(version);
        const intervals = size === 145 ? 26 : Math.ceil((size - 13) / (2 * posCount - 2)) * 2;
        const positions = [size - 7];
        for (let i = 1; i < posCount - 1; i++) {
          positions[i] = positions[i - 1] - intervals;
        }
        positions.push(6);
        return positions.reverse();
      };
      exports.getPositions = function getPositions(version) {
        const coords = [];
        const pos = exports.getRowColCoords(version);
        const posLength = pos.length;
        for (let i = 0; i < posLength; i++) {
          for (let j = 0; j < posLength; j++) {
            if (i === 0 && j === 0 || // top-left
            i === 0 && j === posLength - 1 || // bottom-left
            i === posLength - 1 && j === 0) {
              continue;
            }
            coords.push([pos[i], pos[j]]);
          }
        }
        return coords;
      };
    }
  });

  // node_modules/qrcode/lib/core/finder-pattern.js
  var require_finder_pattern = __commonJS({
    "node_modules/qrcode/lib/core/finder-pattern.js"(exports) {
      var getSymbolSize = require_utils().getSymbolSize;
      var FINDER_PATTERN_SIZE = 7;
      exports.getPositions = function getPositions(version) {
        const size = getSymbolSize(version);
        return [
          // top-left
          [0, 0],
          // top-right
          [size - FINDER_PATTERN_SIZE, 0],
          // bottom-left
          [0, size - FINDER_PATTERN_SIZE]
        ];
      };
    }
  });

  // node_modules/qrcode/lib/core/mask-pattern.js
  var require_mask_pattern = __commonJS({
    "node_modules/qrcode/lib/core/mask-pattern.js"(exports) {
      exports.Patterns = {
        PATTERN000: 0,
        PATTERN001: 1,
        PATTERN010: 2,
        PATTERN011: 3,
        PATTERN100: 4,
        PATTERN101: 5,
        PATTERN110: 6,
        PATTERN111: 7
      };
      var PenaltyScores = {
        N1: 3,
        N2: 3,
        N3: 40,
        N4: 10
      };
      exports.isValid = function isValid(mask) {
        return mask != null && mask !== "" && !isNaN(mask) && mask >= 0 && mask <= 7;
      };
      exports.from = function from(value) {
        return exports.isValid(value) ? parseInt(value, 10) : void 0;
      };
      exports.getPenaltyN1 = function getPenaltyN1(data) {
        const size = data.size;
        let points = 0;
        let sameCountCol = 0;
        let sameCountRow = 0;
        let lastCol = null;
        let lastRow = null;
        for (let row = 0; row < size; row++) {
          sameCountCol = sameCountRow = 0;
          lastCol = lastRow = null;
          for (let col = 0; col < size; col++) {
            let module2 = data.get(row, col);
            if (module2 === lastCol) {
              sameCountCol++;
            } else {
              if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5);
              lastCol = module2;
              sameCountCol = 1;
            }
            module2 = data.get(col, row);
            if (module2 === lastRow) {
              sameCountRow++;
            } else {
              if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5);
              lastRow = module2;
              sameCountRow = 1;
            }
          }
          if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5);
          if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5);
        }
        return points;
      };
      exports.getPenaltyN2 = function getPenaltyN2(data) {
        const size = data.size;
        let points = 0;
        for (let row = 0; row < size - 1; row++) {
          for (let col = 0; col < size - 1; col++) {
            const last = data.get(row, col) + data.get(row, col + 1) + data.get(row + 1, col) + data.get(row + 1, col + 1);
            if (last === 4 || last === 0) points++;
          }
        }
        return points * PenaltyScores.N2;
      };
      exports.getPenaltyN3 = function getPenaltyN3(data) {
        const size = data.size;
        let points = 0;
        let bitsCol = 0;
        let bitsRow = 0;
        for (let row = 0; row < size; row++) {
          bitsCol = bitsRow = 0;
          for (let col = 0; col < size; col++) {
            bitsCol = bitsCol << 1 & 2047 | data.get(row, col);
            if (col >= 10 && (bitsCol === 1488 || bitsCol === 93)) points++;
            bitsRow = bitsRow << 1 & 2047 | data.get(col, row);
            if (col >= 10 && (bitsRow === 1488 || bitsRow === 93)) points++;
          }
        }
        return points * PenaltyScores.N3;
      };
      exports.getPenaltyN4 = function getPenaltyN4(data) {
        let darkCount = 0;
        const modulesCount = data.data.length;
        for (let i = 0; i < modulesCount; i++) darkCount += data.data[i];
        const k = Math.abs(Math.ceil(darkCount * 100 / modulesCount / 5) - 10);
        return k * PenaltyScores.N4;
      };
      function getMaskAt(maskPattern, i, j) {
        switch (maskPattern) {
          case exports.Patterns.PATTERN000:
            return (i + j) % 2 === 0;
          case exports.Patterns.PATTERN001:
            return i % 2 === 0;
          case exports.Patterns.PATTERN010:
            return j % 3 === 0;
          case exports.Patterns.PATTERN011:
            return (i + j) % 3 === 0;
          case exports.Patterns.PATTERN100:
            return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
          case exports.Patterns.PATTERN101:
            return i * j % 2 + i * j % 3 === 0;
          case exports.Patterns.PATTERN110:
            return (i * j % 2 + i * j % 3) % 2 === 0;
          case exports.Patterns.PATTERN111:
            return (i * j % 3 + (i + j) % 2) % 2 === 0;
          default:
            throw new Error("bad maskPattern:" + maskPattern);
        }
      }
      exports.applyMask = function applyMask(pattern, data) {
        const size = data.size;
        for (let col = 0; col < size; col++) {
          for (let row = 0; row < size; row++) {
            if (data.isReserved(row, col)) continue;
            data.xor(row, col, getMaskAt(pattern, row, col));
          }
        }
      };
      exports.getBestMask = function getBestMask(data, setupFormatFunc) {
        const numPatterns = Object.keys(exports.Patterns).length;
        let bestPattern = 0;
        let lowerPenalty = Infinity;
        for (let p = 0; p < numPatterns; p++) {
          setupFormatFunc(p);
          exports.applyMask(p, data);
          const penalty = exports.getPenaltyN1(data) + exports.getPenaltyN2(data) + exports.getPenaltyN3(data) + exports.getPenaltyN4(data);
          exports.applyMask(p, data);
          if (penalty < lowerPenalty) {
            lowerPenalty = penalty;
            bestPattern = p;
          }
        }
        return bestPattern;
      };
    }
  });

  // node_modules/qrcode/lib/core/error-correction-code.js
  var require_error_correction_code = __commonJS({
    "node_modules/qrcode/lib/core/error-correction-code.js"(exports) {
      var ECLevel = require_error_correction_level();
      var EC_BLOCKS_TABLE = [
        // L  M  Q  H
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        2,
        2,
        1,
        2,
        2,
        4,
        1,
        2,
        4,
        4,
        2,
        4,
        4,
        4,
        2,
        4,
        6,
        5,
        2,
        4,
        6,
        6,
        2,
        5,
        8,
        8,
        4,
        5,
        8,
        8,
        4,
        5,
        8,
        11,
        4,
        8,
        10,
        11,
        4,
        9,
        12,
        16,
        4,
        9,
        16,
        16,
        6,
        10,
        12,
        18,
        6,
        10,
        17,
        16,
        6,
        11,
        16,
        19,
        6,
        13,
        18,
        21,
        7,
        14,
        21,
        25,
        8,
        16,
        20,
        25,
        8,
        17,
        23,
        25,
        9,
        17,
        23,
        34,
        9,
        18,
        25,
        30,
        10,
        20,
        27,
        32,
        12,
        21,
        29,
        35,
        12,
        23,
        34,
        37,
        12,
        25,
        34,
        40,
        13,
        26,
        35,
        42,
        14,
        28,
        38,
        45,
        15,
        29,
        40,
        48,
        16,
        31,
        43,
        51,
        17,
        33,
        45,
        54,
        18,
        35,
        48,
        57,
        19,
        37,
        51,
        60,
        19,
        38,
        53,
        63,
        20,
        40,
        56,
        66,
        21,
        43,
        59,
        70,
        22,
        45,
        62,
        74,
        24,
        47,
        65,
        77,
        25,
        49,
        68,
        81
      ];
      var EC_CODEWORDS_TABLE = [
        // L  M  Q  H
        7,
        10,
        13,
        17,
        10,
        16,
        22,
        28,
        15,
        26,
        36,
        44,
        20,
        36,
        52,
        64,
        26,
        48,
        72,
        88,
        36,
        64,
        96,
        112,
        40,
        72,
        108,
        130,
        48,
        88,
        132,
        156,
        60,
        110,
        160,
        192,
        72,
        130,
        192,
        224,
        80,
        150,
        224,
        264,
        96,
        176,
        260,
        308,
        104,
        198,
        288,
        352,
        120,
        216,
        320,
        384,
        132,
        240,
        360,
        432,
        144,
        280,
        408,
        480,
        168,
        308,
        448,
        532,
        180,
        338,
        504,
        588,
        196,
        364,
        546,
        650,
        224,
        416,
        600,
        700,
        224,
        442,
        644,
        750,
        252,
        476,
        690,
        816,
        270,
        504,
        750,
        900,
        300,
        560,
        810,
        960,
        312,
        588,
        870,
        1050,
        336,
        644,
        952,
        1110,
        360,
        700,
        1020,
        1200,
        390,
        728,
        1050,
        1260,
        420,
        784,
        1140,
        1350,
        450,
        812,
        1200,
        1440,
        480,
        868,
        1290,
        1530,
        510,
        924,
        1350,
        1620,
        540,
        980,
        1440,
        1710,
        570,
        1036,
        1530,
        1800,
        570,
        1064,
        1590,
        1890,
        600,
        1120,
        1680,
        1980,
        630,
        1204,
        1770,
        2100,
        660,
        1260,
        1860,
        2220,
        720,
        1316,
        1950,
        2310,
        750,
        1372,
        2040,
        2430
      ];
      exports.getBlocksCount = function getBlocksCount(version, errorCorrectionLevel) {
        switch (errorCorrectionLevel) {
          case ECLevel.L:
            return EC_BLOCKS_TABLE[(version - 1) * 4 + 0];
          case ECLevel.M:
            return EC_BLOCKS_TABLE[(version - 1) * 4 + 1];
          case ECLevel.Q:
            return EC_BLOCKS_TABLE[(version - 1) * 4 + 2];
          case ECLevel.H:
            return EC_BLOCKS_TABLE[(version - 1) * 4 + 3];
          default:
            return void 0;
        }
      };
      exports.getTotalCodewordsCount = function getTotalCodewordsCount(version, errorCorrectionLevel) {
        switch (errorCorrectionLevel) {
          case ECLevel.L:
            return EC_CODEWORDS_TABLE[(version - 1) * 4 + 0];
          case ECLevel.M:
            return EC_CODEWORDS_TABLE[(version - 1) * 4 + 1];
          case ECLevel.Q:
            return EC_CODEWORDS_TABLE[(version - 1) * 4 + 2];
          case ECLevel.H:
            return EC_CODEWORDS_TABLE[(version - 1) * 4 + 3];
          default:
            return void 0;
        }
      };
    }
  });

  // node_modules/qrcode/lib/core/galois-field.js
  var require_galois_field = __commonJS({
    "node_modules/qrcode/lib/core/galois-field.js"(exports) {
      var EXP_TABLE = new Uint8Array(512);
      var LOG_TABLE = new Uint8Array(256);
      (function initTables() {
        let x = 1;
        for (let i = 0; i < 255; i++) {
          EXP_TABLE[i] = x;
          LOG_TABLE[x] = i;
          x <<= 1;
          if (x & 256) {
            x ^= 285;
          }
        }
        for (let i = 255; i < 512; i++) {
          EXP_TABLE[i] = EXP_TABLE[i - 255];
        }
      })();
      exports.log = function log(n) {
        if (n < 1) throw new Error("log(" + n + ")");
        return LOG_TABLE[n];
      };
      exports.exp = function exp(n) {
        return EXP_TABLE[n];
      };
      exports.mul = function mul(x, y) {
        if (x === 0 || y === 0) return 0;
        return EXP_TABLE[LOG_TABLE[x] + LOG_TABLE[y]];
      };
    }
  });

  // node_modules/qrcode/lib/core/polynomial.js
  var require_polynomial = __commonJS({
    "node_modules/qrcode/lib/core/polynomial.js"(exports) {
      var GF = require_galois_field();
      exports.mul = function mul(p1, p2) {
        const coeff = new Uint8Array(p1.length + p2.length - 1);
        for (let i = 0; i < p1.length; i++) {
          for (let j = 0; j < p2.length; j++) {
            coeff[i + j] ^= GF.mul(p1[i], p2[j]);
          }
        }
        return coeff;
      };
      exports.mod = function mod(divident, divisor) {
        let result = new Uint8Array(divident);
        while (result.length - divisor.length >= 0) {
          const coeff = result[0];
          for (let i = 0; i < divisor.length; i++) {
            result[i] ^= GF.mul(divisor[i], coeff);
          }
          let offset = 0;
          while (offset < result.length && result[offset] === 0) offset++;
          result = result.slice(offset);
        }
        return result;
      };
      exports.generateECPolynomial = function generateECPolynomial(degree) {
        let poly = new Uint8Array([1]);
        for (let i = 0; i < degree; i++) {
          poly = exports.mul(poly, new Uint8Array([1, GF.exp(i)]));
        }
        return poly;
      };
    }
  });

  // node_modules/qrcode/lib/core/reed-solomon-encoder.js
  var require_reed_solomon_encoder = __commonJS({
    "node_modules/qrcode/lib/core/reed-solomon-encoder.js"(exports, module) {
      var Polynomial = require_polynomial();
      function ReedSolomonEncoder(degree) {
        this.genPoly = void 0;
        this.degree = degree;
        if (this.degree) this.initialize(this.degree);
      }
      ReedSolomonEncoder.prototype.initialize = function initialize(degree) {
        this.degree = degree;
        this.genPoly = Polynomial.generateECPolynomial(this.degree);
      };
      ReedSolomonEncoder.prototype.encode = function encode(data) {
        if (!this.genPoly) {
          throw new Error("Encoder not initialized");
        }
        const paddedData = new Uint8Array(data.length + this.degree);
        paddedData.set(data);
        const remainder = Polynomial.mod(paddedData, this.genPoly);
        const start = this.degree - remainder.length;
        if (start > 0) {
          const buff = new Uint8Array(this.degree);
          buff.set(remainder, start);
          return buff;
        }
        return remainder;
      };
      module.exports = ReedSolomonEncoder;
    }
  });

  // node_modules/qrcode/lib/core/version-check.js
  var require_version_check = __commonJS({
    "node_modules/qrcode/lib/core/version-check.js"(exports) {
      exports.isValid = function isValid(version) {
        return !isNaN(version) && version >= 1 && version <= 40;
      };
    }
  });

  // node_modules/qrcode/lib/core/regex.js
  var require_regex = __commonJS({
    "node_modules/qrcode/lib/core/regex.js"(exports) {
      var numeric = "[0-9]+";
      var alphanumeric = "[A-Z $%*+\\-./:]+";
      var kanji = "(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";
      kanji = kanji.replace(/u/g, "\\u");
      var byte = "(?:(?![A-Z0-9 $%*+\\-./:]|" + kanji + ")(?:.|[\r\n]))+";
      exports.KANJI = new RegExp(kanji, "g");
      exports.BYTE_KANJI = new RegExp("[^A-Z0-9 $%*+\\-./:]+", "g");
      exports.BYTE = new RegExp(byte, "g");
      exports.NUMERIC = new RegExp(numeric, "g");
      exports.ALPHANUMERIC = new RegExp(alphanumeric, "g");
      var TEST_KANJI = new RegExp("^" + kanji + "$");
      var TEST_NUMERIC = new RegExp("^" + numeric + "$");
      var TEST_ALPHANUMERIC = new RegExp("^[A-Z0-9 $%*+\\-./:]+$");
      exports.testKanji = function testKanji(str) {
        return TEST_KANJI.test(str);
      };
      exports.testNumeric = function testNumeric(str) {
        return TEST_NUMERIC.test(str);
      };
      exports.testAlphanumeric = function testAlphanumeric(str) {
        return TEST_ALPHANUMERIC.test(str);
      };
    }
  });

  // node_modules/qrcode/lib/core/mode.js
  var require_mode = __commonJS({
    "node_modules/qrcode/lib/core/mode.js"(exports) {
      var VersionCheck = require_version_check();
      var Regex = require_regex();
      exports.NUMERIC = {
        id: "Numeric",
        bit: 1 << 0,
        ccBits: [10, 12, 14]
      };
      exports.ALPHANUMERIC = {
        id: "Alphanumeric",
        bit: 1 << 1,
        ccBits: [9, 11, 13]
      };
      exports.BYTE = {
        id: "Byte",
        bit: 1 << 2,
        ccBits: [8, 16, 16]
      };
      exports.KANJI = {
        id: "Kanji",
        bit: 1 << 3,
        ccBits: [8, 10, 12]
      };
      exports.MIXED = {
        bit: -1
      };
      exports.getCharCountIndicator = function getCharCountIndicator(mode, version) {
        if (!mode.ccBits) throw new Error("Invalid mode: " + mode);
        if (!VersionCheck.isValid(version)) {
          throw new Error("Invalid version: " + version);
        }
        if (version >= 1 && version < 10) return mode.ccBits[0];
        else if (version < 27) return mode.ccBits[1];
        return mode.ccBits[2];
      };
      exports.getBestModeForData = function getBestModeForData(dataStr) {
        if (Regex.testNumeric(dataStr)) return exports.NUMERIC;
        else if (Regex.testAlphanumeric(dataStr)) return exports.ALPHANUMERIC;
        else if (Regex.testKanji(dataStr)) return exports.KANJI;
        else return exports.BYTE;
      };
      exports.toString = function toString(mode) {
        if (mode && mode.id) return mode.id;
        throw new Error("Invalid mode");
      };
      exports.isValid = function isValid(mode) {
        return mode && mode.bit && mode.ccBits;
      };
      function fromString(string) {
        if (typeof string !== "string") {
          throw new Error("Param is not a string");
        }
        const lcStr = string.toLowerCase();
        switch (lcStr) {
          case "numeric":
            return exports.NUMERIC;
          case "alphanumeric":
            return exports.ALPHANUMERIC;
          case "kanji":
            return exports.KANJI;
          case "byte":
            return exports.BYTE;
          default:
            throw new Error("Unknown mode: " + string);
        }
      }
      exports.from = function from(value, defaultValue) {
        if (exports.isValid(value)) {
          return value;
        }
        try {
          return fromString(value);
        } catch (e) {
          return defaultValue;
        }
      };
    }
  });

  // node_modules/qrcode/lib/core/version.js
  var require_version = __commonJS({
    "node_modules/qrcode/lib/core/version.js"(exports) {
      var Utils = require_utils();
      var ECCode = require_error_correction_code();
      var ECLevel = require_error_correction_level();
      var Mode = require_mode();
      var VersionCheck = require_version_check();
      var G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
      var G18_BCH = Utils.getBCHDigit(G18);
      function getBestVersionForDataLength(mode, length, errorCorrectionLevel) {
        for (let currentVersion = 1; currentVersion <= 40; currentVersion++) {
          if (length <= exports.getCapacity(currentVersion, errorCorrectionLevel, mode)) {
            return currentVersion;
          }
        }
        return void 0;
      }
      function getReservedBitsCount(mode, version) {
        return Mode.getCharCountIndicator(mode, version) + 4;
      }
      function getTotalBitsFromDataArray(segments, version) {
        let totalBits = 0;
        segments.forEach(function(data) {
          const reservedBits = getReservedBitsCount(data.mode, version);
          totalBits += reservedBits + data.getBitsLength();
        });
        return totalBits;
      }
      function getBestVersionForMixedData(segments, errorCorrectionLevel) {
        for (let currentVersion = 1; currentVersion <= 40; currentVersion++) {
          const length = getTotalBitsFromDataArray(segments, currentVersion);
          if (length <= exports.getCapacity(currentVersion, errorCorrectionLevel, Mode.MIXED)) {
            return currentVersion;
          }
        }
        return void 0;
      }
      exports.from = function from(value, defaultValue) {
        if (VersionCheck.isValid(value)) {
          return parseInt(value, 10);
        }
        return defaultValue;
      };
      exports.getCapacity = function getCapacity(version, errorCorrectionLevel, mode) {
        if (!VersionCheck.isValid(version)) {
          throw new Error("Invalid QR Code version");
        }
        if (typeof mode === "undefined") mode = Mode.BYTE;
        const totalCodewords = Utils.getSymbolTotalCodewords(version);
        const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
        const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8;
        if (mode === Mode.MIXED) return dataTotalCodewordsBits;
        const usableBits = dataTotalCodewordsBits - getReservedBitsCount(mode, version);
        switch (mode) {
          case Mode.NUMERIC:
            return Math.floor(usableBits / 10 * 3);
          case Mode.ALPHANUMERIC:
            return Math.floor(usableBits / 11 * 2);
          case Mode.KANJI:
            return Math.floor(usableBits / 13);
          case Mode.BYTE:
          default:
            return Math.floor(usableBits / 8);
        }
      };
      exports.getBestVersionForData = function getBestVersionForData(data, errorCorrectionLevel) {
        let seg;
        const ecl = ECLevel.from(errorCorrectionLevel, ECLevel.M);
        if (Array.isArray(data)) {
          if (data.length > 1) {
            return getBestVersionForMixedData(data, ecl);
          }
          if (data.length === 0) {
            return 1;
          }
          seg = data[0];
        } else {
          seg = data;
        }
        return getBestVersionForDataLength(seg.mode, seg.getLength(), ecl);
      };
      exports.getEncodedBits = function getEncodedBits(version) {
        if (!VersionCheck.isValid(version) || version < 7) {
          throw new Error("Invalid QR Code version");
        }
        let d = version << 12;
        while (Utils.getBCHDigit(d) - G18_BCH >= 0) {
          d ^= G18 << Utils.getBCHDigit(d) - G18_BCH;
        }
        return version << 12 | d;
      };
    }
  });

  // node_modules/qrcode/lib/core/format-info.js
  var require_format_info = __commonJS({
    "node_modules/qrcode/lib/core/format-info.js"(exports) {
      var Utils = require_utils();
      var G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
      var G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
      var G15_BCH = Utils.getBCHDigit(G15);
      exports.getEncodedBits = function getEncodedBits(errorCorrectionLevel, mask) {
        const data = errorCorrectionLevel.bit << 3 | mask;
        let d = data << 10;
        while (Utils.getBCHDigit(d) - G15_BCH >= 0) {
          d ^= G15 << Utils.getBCHDigit(d) - G15_BCH;
        }
        return (data << 10 | d) ^ G15_MASK;
      };
    }
  });

  // node_modules/qrcode/lib/core/numeric-data.js
  var require_numeric_data = __commonJS({
    "node_modules/qrcode/lib/core/numeric-data.js"(exports, module) {
      var Mode = require_mode();
      function NumericData(data) {
        this.mode = Mode.NUMERIC;
        this.data = data.toString();
      }
      NumericData.getBitsLength = function getBitsLength(length) {
        return 10 * Math.floor(length / 3) + (length % 3 ? length % 3 * 3 + 1 : 0);
      };
      NumericData.prototype.getLength = function getLength() {
        return this.data.length;
      };
      NumericData.prototype.getBitsLength = function getBitsLength() {
        return NumericData.getBitsLength(this.data.length);
      };
      NumericData.prototype.write = function write(bitBuffer) {
        let i, group, value;
        for (i = 0; i + 3 <= this.data.length; i += 3) {
          group = this.data.substr(i, 3);
          value = parseInt(group, 10);
          bitBuffer.put(value, 10);
        }
        const remainingNum = this.data.length - i;
        if (remainingNum > 0) {
          group = this.data.substr(i);
          value = parseInt(group, 10);
          bitBuffer.put(value, remainingNum * 3 + 1);
        }
      };
      module.exports = NumericData;
    }
  });

  // node_modules/qrcode/lib/core/alphanumeric-data.js
  var require_alphanumeric_data = __commonJS({
    "node_modules/qrcode/lib/core/alphanumeric-data.js"(exports, module) {
      var Mode = require_mode();
      var ALPHA_NUM_CHARS = [
        "0",
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8",
        "9",
        "A",
        "B",
        "C",
        "D",
        "E",
        "F",
        "G",
        "H",
        "I",
        "J",
        "K",
        "L",
        "M",
        "N",
        "O",
        "P",
        "Q",
        "R",
        "S",
        "T",
        "U",
        "V",
        "W",
        "X",
        "Y",
        "Z",
        " ",
        "$",
        "%",
        "*",
        "+",
        "-",
        ".",
        "/",
        ":"
      ];
      function AlphanumericData(data) {
        this.mode = Mode.ALPHANUMERIC;
        this.data = data;
      }
      AlphanumericData.getBitsLength = function getBitsLength(length) {
        return 11 * Math.floor(length / 2) + 6 * (length % 2);
      };
      AlphanumericData.prototype.getLength = function getLength() {
        return this.data.length;
      };
      AlphanumericData.prototype.getBitsLength = function getBitsLength() {
        return AlphanumericData.getBitsLength(this.data.length);
      };
      AlphanumericData.prototype.write = function write(bitBuffer) {
        let i;
        for (i = 0; i + 2 <= this.data.length; i += 2) {
          let value = ALPHA_NUM_CHARS.indexOf(this.data[i]) * 45;
          value += ALPHA_NUM_CHARS.indexOf(this.data[i + 1]);
          bitBuffer.put(value, 11);
        }
        if (this.data.length % 2) {
          bitBuffer.put(ALPHA_NUM_CHARS.indexOf(this.data[i]), 6);
        }
      };
      module.exports = AlphanumericData;
    }
  });

  // node_modules/qrcode/lib/core/byte-data.js
  var require_byte_data = __commonJS({
    "node_modules/qrcode/lib/core/byte-data.js"(exports, module) {
      var Mode = require_mode();
      function ByteData(data) {
        this.mode = Mode.BYTE;
        if (typeof data === "string") {
          this.data = new TextEncoder().encode(data);
        } else {
          this.data = new Uint8Array(data);
        }
      }
      ByteData.getBitsLength = function getBitsLength(length) {
        return length * 8;
      };
      ByteData.prototype.getLength = function getLength() {
        return this.data.length;
      };
      ByteData.prototype.getBitsLength = function getBitsLength() {
        return ByteData.getBitsLength(this.data.length);
      };
      ByteData.prototype.write = function(bitBuffer) {
        for (let i = 0, l = this.data.length; i < l; i++) {
          bitBuffer.put(this.data[i], 8);
        }
      };
      module.exports = ByteData;
    }
  });

  // node_modules/qrcode/lib/core/kanji-data.js
  var require_kanji_data = __commonJS({
    "node_modules/qrcode/lib/core/kanji-data.js"(exports, module) {
      var Mode = require_mode();
      var Utils = require_utils();
      function KanjiData(data) {
        this.mode = Mode.KANJI;
        this.data = data;
      }
      KanjiData.getBitsLength = function getBitsLength(length) {
        return length * 13;
      };
      KanjiData.prototype.getLength = function getLength() {
        return this.data.length;
      };
      KanjiData.prototype.getBitsLength = function getBitsLength() {
        return KanjiData.getBitsLength(this.data.length);
      };
      KanjiData.prototype.write = function(bitBuffer) {
        let i;
        for (i = 0; i < this.data.length; i++) {
          let value = Utils.toSJIS(this.data[i]);
          if (value >= 33088 && value <= 40956) {
            value -= 33088;
          } else if (value >= 57408 && value <= 60351) {
            value -= 49472;
          } else {
            throw new Error(
              "Invalid SJIS character: " + this.data[i] + "\nMake sure your charset is UTF-8"
            );
          }
          value = (value >>> 8 & 255) * 192 + (value & 255);
          bitBuffer.put(value, 13);
        }
      };
      module.exports = KanjiData;
    }
  });

  // node_modules/dijkstrajs/dijkstra.js
  var require_dijkstra = __commonJS({
    "node_modules/dijkstrajs/dijkstra.js"(exports, module) {
      "use strict";
      var dijkstra = {
        single_source_shortest_paths: function(graph, s, d) {
          var predecessors = {};
          var costs = {};
          costs[s] = 0;
          var open = dijkstra.PriorityQueue.make();
          open.push(s, 0);
          var closest, u, v, cost_of_s_to_u, adjacent_nodes, cost_of_e, cost_of_s_to_u_plus_cost_of_e, cost_of_s_to_v, first_visit;
          while (!open.empty()) {
            closest = open.pop();
            u = closest.value;
            cost_of_s_to_u = closest.cost;
            adjacent_nodes = graph[u] || {};
            for (v in adjacent_nodes) {
              if (adjacent_nodes.hasOwnProperty(v)) {
                cost_of_e = adjacent_nodes[v];
                cost_of_s_to_u_plus_cost_of_e = cost_of_s_to_u + cost_of_e;
                cost_of_s_to_v = costs[v];
                first_visit = typeof costs[v] === "undefined";
                if (first_visit || cost_of_s_to_v > cost_of_s_to_u_plus_cost_of_e) {
                  costs[v] = cost_of_s_to_u_plus_cost_of_e;
                  open.push(v, cost_of_s_to_u_plus_cost_of_e);
                  predecessors[v] = u;
                }
              }
            }
          }
          if (typeof d !== "undefined" && typeof costs[d] === "undefined") {
            var msg = ["Could not find a path from ", s, " to ", d, "."].join("");
            throw new Error(msg);
          }
          return predecessors;
        },
        extract_shortest_path_from_predecessor_list: function(predecessors, d) {
          var nodes = [];
          var u = d;
          var predecessor;
          while (u) {
            nodes.push(u);
            predecessor = predecessors[u];
            u = predecessors[u];
          }
          nodes.reverse();
          return nodes;
        },
        find_path: function(graph, s, d) {
          var predecessors = dijkstra.single_source_shortest_paths(graph, s, d);
          return dijkstra.extract_shortest_path_from_predecessor_list(
            predecessors,
            d
          );
        },
        /**
         * A very naive priority queue implementation.
         */
        PriorityQueue: {
          make: function(opts) {
            var T = dijkstra.PriorityQueue, t = {}, key;
            opts = opts || {};
            for (key in T) {
              if (T.hasOwnProperty(key)) {
                t[key] = T[key];
              }
            }
            t.queue = [];
            t.sorter = opts.sorter || T.default_sorter;
            return t;
          },
          default_sorter: function(a, b) {
            return a.cost - b.cost;
          },
          /**
           * Add a new item to the queue and ensure the highest priority element
           * is at the front of the queue.
           */
          push: function(value, cost) {
            var item = { value, cost };
            this.queue.push(item);
            this.queue.sort(this.sorter);
          },
          /**
           * Return the highest priority element in the queue.
           */
          pop: function() {
            return this.queue.shift();
          },
          empty: function() {
            return this.queue.length === 0;
          }
        }
      };
      if (typeof module !== "undefined") {
        module.exports = dijkstra;
      }
    }
  });

  // node_modules/qrcode/lib/core/segments.js
  var require_segments = __commonJS({
    "node_modules/qrcode/lib/core/segments.js"(exports) {
      var Mode = require_mode();
      var NumericData = require_numeric_data();
      var AlphanumericData = require_alphanumeric_data();
      var ByteData = require_byte_data();
      var KanjiData = require_kanji_data();
      var Regex = require_regex();
      var Utils = require_utils();
      var dijkstra = require_dijkstra();
      function getStringByteLength(str) {
        return unescape(encodeURIComponent(str)).length;
      }
      function getSegments(regex, mode, str) {
        const segments = [];
        let result;
        while ((result = regex.exec(str)) !== null) {
          segments.push({
            data: result[0],
            index: result.index,
            mode,
            length: result[0].length
          });
        }
        return segments;
      }
      function getSegmentsFromString(dataStr) {
        const numSegs = getSegments(Regex.NUMERIC, Mode.NUMERIC, dataStr);
        const alphaNumSegs = getSegments(Regex.ALPHANUMERIC, Mode.ALPHANUMERIC, dataStr);
        let byteSegs;
        let kanjiSegs;
        if (Utils.isKanjiModeEnabled()) {
          byteSegs = getSegments(Regex.BYTE, Mode.BYTE, dataStr);
          kanjiSegs = getSegments(Regex.KANJI, Mode.KANJI, dataStr);
        } else {
          byteSegs = getSegments(Regex.BYTE_KANJI, Mode.BYTE, dataStr);
          kanjiSegs = [];
        }
        const segs = numSegs.concat(alphaNumSegs, byteSegs, kanjiSegs);
        return segs.sort(function(s1, s2) {
          return s1.index - s2.index;
        }).map(function(obj) {
          return {
            data: obj.data,
            mode: obj.mode,
            length: obj.length
          };
        });
      }
      function getSegmentBitsLength(length, mode) {
        switch (mode) {
          case Mode.NUMERIC:
            return NumericData.getBitsLength(length);
          case Mode.ALPHANUMERIC:
            return AlphanumericData.getBitsLength(length);
          case Mode.KANJI:
            return KanjiData.getBitsLength(length);
          case Mode.BYTE:
            return ByteData.getBitsLength(length);
        }
      }
      function mergeSegments(segs) {
        return segs.reduce(function(acc, curr) {
          const prevSeg = acc.length - 1 >= 0 ? acc[acc.length - 1] : null;
          if (prevSeg && prevSeg.mode === curr.mode) {
            acc[acc.length - 1].data += curr.data;
            return acc;
          }
          acc.push(curr);
          return acc;
        }, []);
      }
      function buildNodes(segs) {
        const nodes = [];
        for (let i = 0; i < segs.length; i++) {
          const seg = segs[i];
          switch (seg.mode) {
            case Mode.NUMERIC:
              nodes.push([
                seg,
                { data: seg.data, mode: Mode.ALPHANUMERIC, length: seg.length },
                { data: seg.data, mode: Mode.BYTE, length: seg.length }
              ]);
              break;
            case Mode.ALPHANUMERIC:
              nodes.push([
                seg,
                { data: seg.data, mode: Mode.BYTE, length: seg.length }
              ]);
              break;
            case Mode.KANJI:
              nodes.push([
                seg,
                { data: seg.data, mode: Mode.BYTE, length: getStringByteLength(seg.data) }
              ]);
              break;
            case Mode.BYTE:
              nodes.push([
                { data: seg.data, mode: Mode.BYTE, length: getStringByteLength(seg.data) }
              ]);
          }
        }
        return nodes;
      }
      function buildGraph(nodes, version) {
        const table = {};
        const graph = { start: {} };
        let prevNodeIds = ["start"];
        for (let i = 0; i < nodes.length; i++) {
          const nodeGroup = nodes[i];
          const currentNodeIds = [];
          for (let j = 0; j < nodeGroup.length; j++) {
            const node = nodeGroup[j];
            const key = "" + i + j;
            currentNodeIds.push(key);
            table[key] = { node, lastCount: 0 };
            graph[key] = {};
            for (let n = 0; n < prevNodeIds.length; n++) {
              const prevNodeId = prevNodeIds[n];
              if (table[prevNodeId] && table[prevNodeId].node.mode === node.mode) {
                graph[prevNodeId][key] = getSegmentBitsLength(table[prevNodeId].lastCount + node.length, node.mode) - getSegmentBitsLength(table[prevNodeId].lastCount, node.mode);
                table[prevNodeId].lastCount += node.length;
              } else {
                if (table[prevNodeId]) table[prevNodeId].lastCount = node.length;
                graph[prevNodeId][key] = getSegmentBitsLength(node.length, node.mode) + 4 + Mode.getCharCountIndicator(node.mode, version);
              }
            }
          }
          prevNodeIds = currentNodeIds;
        }
        for (let n = 0; n < prevNodeIds.length; n++) {
          graph[prevNodeIds[n]].end = 0;
        }
        return { map: graph, table };
      }
      function buildSingleSegment(data, modesHint) {
        let mode;
        const bestMode = Mode.getBestModeForData(data);
        mode = Mode.from(modesHint, bestMode);
        if (mode !== Mode.BYTE && mode.bit < bestMode.bit) {
          throw new Error('"' + data + '" cannot be encoded with mode ' + Mode.toString(mode) + ".\n Suggested mode is: " + Mode.toString(bestMode));
        }
        if (mode === Mode.KANJI && !Utils.isKanjiModeEnabled()) {
          mode = Mode.BYTE;
        }
        switch (mode) {
          case Mode.NUMERIC:
            return new NumericData(data);
          case Mode.ALPHANUMERIC:
            return new AlphanumericData(data);
          case Mode.KANJI:
            return new KanjiData(data);
          case Mode.BYTE:
            return new ByteData(data);
        }
      }
      exports.fromArray = function fromArray(array) {
        return array.reduce(function(acc, seg) {
          if (typeof seg === "string") {
            acc.push(buildSingleSegment(seg, null));
          } else if (seg.data) {
            acc.push(buildSingleSegment(seg.data, seg.mode));
          }
          return acc;
        }, []);
      };
      exports.fromString = function fromString(data, version) {
        const segs = getSegmentsFromString(data, Utils.isKanjiModeEnabled());
        const nodes = buildNodes(segs);
        const graph = buildGraph(nodes, version);
        const path = dijkstra.find_path(graph.map, "start", "end");
        const optimizedSegs = [];
        for (let i = 1; i < path.length - 1; i++) {
          optimizedSegs.push(graph.table[path[i]].node);
        }
        return exports.fromArray(mergeSegments(optimizedSegs));
      };
      exports.rawSplit = function rawSplit(data) {
        return exports.fromArray(
          getSegmentsFromString(data, Utils.isKanjiModeEnabled())
        );
      };
    }
  });

  // node_modules/qrcode/lib/core/qrcode.js
  var require_qrcode = __commonJS({
    "node_modules/qrcode/lib/core/qrcode.js"(exports) {
      var Utils = require_utils();
      var ECLevel = require_error_correction_level();
      var BitBuffer = require_bit_buffer();
      var BitMatrix = require_bit_matrix();
      var AlignmentPattern = require_alignment_pattern();
      var FinderPattern = require_finder_pattern();
      var MaskPattern = require_mask_pattern();
      var ECCode = require_error_correction_code();
      var ReedSolomonEncoder = require_reed_solomon_encoder();
      var Version = require_version();
      var FormatInfo = require_format_info();
      var Mode = require_mode();
      var Segments = require_segments();
      function setupFinderPattern(matrix, version) {
        const size = matrix.size;
        const pos = FinderPattern.getPositions(version);
        for (let i = 0; i < pos.length; i++) {
          const row = pos[i][0];
          const col = pos[i][1];
          for (let r = -1; r <= 7; r++) {
            if (row + r <= -1 || size <= row + r) continue;
            for (let c = -1; c <= 7; c++) {
              if (col + c <= -1 || size <= col + c) continue;
              if (r >= 0 && r <= 6 && (c === 0 || c === 6) || c >= 0 && c <= 6 && (r === 0 || r === 6) || r >= 2 && r <= 4 && c >= 2 && c <= 4) {
                matrix.set(row + r, col + c, true, true);
              } else {
                matrix.set(row + r, col + c, false, true);
              }
            }
          }
        }
      }
      function setupTimingPattern(matrix) {
        const size = matrix.size;
        for (let r = 8; r < size - 8; r++) {
          const value = r % 2 === 0;
          matrix.set(r, 6, value, true);
          matrix.set(6, r, value, true);
        }
      }
      function setupAlignmentPattern(matrix, version) {
        const pos = AlignmentPattern.getPositions(version);
        for (let i = 0; i < pos.length; i++) {
          const row = pos[i][0];
          const col = pos[i][1];
          for (let r = -2; r <= 2; r++) {
            for (let c = -2; c <= 2; c++) {
              if (r === -2 || r === 2 || c === -2 || c === 2 || r === 0 && c === 0) {
                matrix.set(row + r, col + c, true, true);
              } else {
                matrix.set(row + r, col + c, false, true);
              }
            }
          }
        }
      }
      function setupVersionInfo(matrix, version) {
        const size = matrix.size;
        const bits = Version.getEncodedBits(version);
        let row, col, mod;
        for (let i = 0; i < 18; i++) {
          row = Math.floor(i / 3);
          col = i % 3 + size - 8 - 3;
          mod = (bits >> i & 1) === 1;
          matrix.set(row, col, mod, true);
          matrix.set(col, row, mod, true);
        }
      }
      function setupFormatInfo(matrix, errorCorrectionLevel, maskPattern) {
        const size = matrix.size;
        const bits = FormatInfo.getEncodedBits(errorCorrectionLevel, maskPattern);
        let i, mod;
        for (i = 0; i < 15; i++) {
          mod = (bits >> i & 1) === 1;
          if (i < 6) {
            matrix.set(i, 8, mod, true);
          } else if (i < 8) {
            matrix.set(i + 1, 8, mod, true);
          } else {
            matrix.set(size - 15 + i, 8, mod, true);
          }
          if (i < 8) {
            matrix.set(8, size - i - 1, mod, true);
          } else if (i < 9) {
            matrix.set(8, 15 - i - 1 + 1, mod, true);
          } else {
            matrix.set(8, 15 - i - 1, mod, true);
          }
        }
        matrix.set(size - 8, 8, 1, true);
      }
      function setupData(matrix, data) {
        const size = matrix.size;
        let inc = -1;
        let row = size - 1;
        let bitIndex = 7;
        let byteIndex = 0;
        for (let col = size - 1; col > 0; col -= 2) {
          if (col === 6) col--;
          while (true) {
            for (let c = 0; c < 2; c++) {
              if (!matrix.isReserved(row, col - c)) {
                let dark = false;
                if (byteIndex < data.length) {
                  dark = (data[byteIndex] >>> bitIndex & 1) === 1;
                }
                matrix.set(row, col - c, dark);
                bitIndex--;
                if (bitIndex === -1) {
                  byteIndex++;
                  bitIndex = 7;
                }
              }
            }
            row += inc;
            if (row < 0 || size <= row) {
              row -= inc;
              inc = -inc;
              break;
            }
          }
        }
      }
      function createData(version, errorCorrectionLevel, segments) {
        const buffer = new BitBuffer();
        segments.forEach(function(data) {
          buffer.put(data.mode.bit, 4);
          buffer.put(data.getLength(), Mode.getCharCountIndicator(data.mode, version));
          data.write(buffer);
        });
        const totalCodewords = Utils.getSymbolTotalCodewords(version);
        const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
        const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8;
        if (buffer.getLengthInBits() + 4 <= dataTotalCodewordsBits) {
          buffer.put(0, 4);
        }
        while (buffer.getLengthInBits() % 8 !== 0) {
          buffer.putBit(0);
        }
        const remainingByte = (dataTotalCodewordsBits - buffer.getLengthInBits()) / 8;
        for (let i = 0; i < remainingByte; i++) {
          buffer.put(i % 2 ? 17 : 236, 8);
        }
        return createCodewords(buffer, version, errorCorrectionLevel);
      }
      function createCodewords(bitBuffer, version, errorCorrectionLevel) {
        const totalCodewords = Utils.getSymbolTotalCodewords(version);
        const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
        const dataTotalCodewords = totalCodewords - ecTotalCodewords;
        const ecTotalBlocks = ECCode.getBlocksCount(version, errorCorrectionLevel);
        const blocksInGroup2 = totalCodewords % ecTotalBlocks;
        const blocksInGroup1 = ecTotalBlocks - blocksInGroup2;
        const totalCodewordsInGroup1 = Math.floor(totalCodewords / ecTotalBlocks);
        const dataCodewordsInGroup1 = Math.floor(dataTotalCodewords / ecTotalBlocks);
        const dataCodewordsInGroup2 = dataCodewordsInGroup1 + 1;
        const ecCount = totalCodewordsInGroup1 - dataCodewordsInGroup1;
        const rs = new ReedSolomonEncoder(ecCount);
        let offset = 0;
        const dcData = new Array(ecTotalBlocks);
        const ecData = new Array(ecTotalBlocks);
        let maxDataSize = 0;
        const buffer = new Uint8Array(bitBuffer.buffer);
        for (let b = 0; b < ecTotalBlocks; b++) {
          const dataSize = b < blocksInGroup1 ? dataCodewordsInGroup1 : dataCodewordsInGroup2;
          dcData[b] = buffer.slice(offset, offset + dataSize);
          ecData[b] = rs.encode(dcData[b]);
          offset += dataSize;
          maxDataSize = Math.max(maxDataSize, dataSize);
        }
        const data = new Uint8Array(totalCodewords);
        let index = 0;
        let i, r;
        for (i = 0; i < maxDataSize; i++) {
          for (r = 0; r < ecTotalBlocks; r++) {
            if (i < dcData[r].length) {
              data[index++] = dcData[r][i];
            }
          }
        }
        for (i = 0; i < ecCount; i++) {
          for (r = 0; r < ecTotalBlocks; r++) {
            data[index++] = ecData[r][i];
          }
        }
        return data;
      }
      function createSymbol(data, version, errorCorrectionLevel, maskPattern) {
        let segments;
        if (Array.isArray(data)) {
          segments = Segments.fromArray(data);
        } else if (typeof data === "string") {
          let estimatedVersion = version;
          if (!estimatedVersion) {
            const rawSegments = Segments.rawSplit(data);
            estimatedVersion = Version.getBestVersionForData(rawSegments, errorCorrectionLevel);
          }
          segments = Segments.fromString(data, estimatedVersion || 40);
        } else {
          throw new Error("Invalid data");
        }
        const bestVersion = Version.getBestVersionForData(segments, errorCorrectionLevel);
        if (!bestVersion) {
          throw new Error("The amount of data is too big to be stored in a QR Code");
        }
        if (!version) {
          version = bestVersion;
        } else if (version < bestVersion) {
          throw new Error(
            "\nThe chosen QR Code version cannot contain this amount of data.\nMinimum version required to store current data is: " + bestVersion + ".\n"
          );
        }
        const dataBits = createData(version, errorCorrectionLevel, segments);
        const moduleCount = Utils.getSymbolSize(version);
        const modules = new BitMatrix(moduleCount);
        setupFinderPattern(modules, version);
        setupTimingPattern(modules);
        setupAlignmentPattern(modules, version);
        setupFormatInfo(modules, errorCorrectionLevel, 0);
        if (version >= 7) {
          setupVersionInfo(modules, version);
        }
        setupData(modules, dataBits);
        if (isNaN(maskPattern)) {
          maskPattern = MaskPattern.getBestMask(
            modules,
            setupFormatInfo.bind(null, modules, errorCorrectionLevel)
          );
        }
        MaskPattern.applyMask(maskPattern, modules);
        setupFormatInfo(modules, errorCorrectionLevel, maskPattern);
        return {
          modules,
          version,
          errorCorrectionLevel,
          maskPattern,
          segments
        };
      }
      exports.create = function create(data, options) {
        if (typeof data === "undefined" || data === "") {
          throw new Error("No input text");
        }
        let errorCorrectionLevel = ECLevel.M;
        let version;
        let mask;
        if (typeof options !== "undefined") {
          errorCorrectionLevel = ECLevel.from(options.errorCorrectionLevel, ECLevel.M);
          version = Version.from(options.version);
          mask = MaskPattern.from(options.maskPattern);
          if (options.toSJISFunc) {
            Utils.setToSJISFunction(options.toSJISFunc);
          }
        }
        return createSymbol(data, version, errorCorrectionLevel, mask);
      };
    }
  });

  // node_modules/qrcode/lib/renderer/utils.js
  var require_utils2 = __commonJS({
    "node_modules/qrcode/lib/renderer/utils.js"(exports) {
      function hex2rgba(hex) {
        if (typeof hex === "number") {
          hex = hex.toString();
        }
        if (typeof hex !== "string") {
          throw new Error("Color should be defined as hex string");
        }
        let hexCode = hex.slice().replace("#", "").split("");
        if (hexCode.length < 3 || hexCode.length === 5 || hexCode.length > 8) {
          throw new Error("Invalid hex color: " + hex);
        }
        if (hexCode.length === 3 || hexCode.length === 4) {
          hexCode = Array.prototype.concat.apply([], hexCode.map(function(c) {
            return [c, c];
          }));
        }
        if (hexCode.length === 6) hexCode.push("F", "F");
        const hexValue = parseInt(hexCode.join(""), 16);
        return {
          r: hexValue >> 24 & 255,
          g: hexValue >> 16 & 255,
          b: hexValue >> 8 & 255,
          a: hexValue & 255,
          hex: "#" + hexCode.slice(0, 6).join("")
        };
      }
      exports.getOptions = function getOptions(options) {
        if (!options) options = {};
        if (!options.color) options.color = {};
        const margin = typeof options.margin === "undefined" || options.margin === null || options.margin < 0 ? 4 : options.margin;
        const width = options.width && options.width >= 21 ? options.width : void 0;
        const scale = options.scale || 4;
        return {
          width,
          scale: width ? 4 : scale,
          margin,
          color: {
            dark: hex2rgba(options.color.dark || "#000000ff"),
            light: hex2rgba(options.color.light || "#ffffffff")
          },
          type: options.type,
          rendererOpts: options.rendererOpts || {}
        };
      };
      exports.getScale = function getScale(qrSize, opts) {
        return opts.width && opts.width >= qrSize + opts.margin * 2 ? opts.width / (qrSize + opts.margin * 2) : opts.scale;
      };
      exports.getImageWidth = function getImageWidth(qrSize, opts) {
        const scale = exports.getScale(qrSize, opts);
        return Math.floor((qrSize + opts.margin * 2) * scale);
      };
      exports.qrToImageData = function qrToImageData(imgData, qr, opts) {
        const size = qr.modules.size;
        const data = qr.modules.data;
        const scale = exports.getScale(size, opts);
        const symbolSize = Math.floor((size + opts.margin * 2) * scale);
        const scaledMargin = opts.margin * scale;
        const palette = [opts.color.light, opts.color.dark];
        for (let i = 0; i < symbolSize; i++) {
          for (let j = 0; j < symbolSize; j++) {
            let posDst = (i * symbolSize + j) * 4;
            let pxColor = opts.color.light;
            if (i >= scaledMargin && j >= scaledMargin && i < symbolSize - scaledMargin && j < symbolSize - scaledMargin) {
              const iSrc = Math.floor((i - scaledMargin) / scale);
              const jSrc = Math.floor((j - scaledMargin) / scale);
              pxColor = palette[data[iSrc * size + jSrc] ? 1 : 0];
            }
            imgData[posDst++] = pxColor.r;
            imgData[posDst++] = pxColor.g;
            imgData[posDst++] = pxColor.b;
            imgData[posDst] = pxColor.a;
          }
        }
      };
    }
  });

  // node_modules/qrcode/lib/renderer/canvas.js
  var require_canvas = __commonJS({
    "node_modules/qrcode/lib/renderer/canvas.js"(exports) {
      var Utils = require_utils2();
      function clearCanvas(ctx, canvas, size) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (!canvas.style) canvas.style = {};
        canvas.height = size;
        canvas.width = size;
        canvas.style.height = size + "px";
        canvas.style.width = size + "px";
      }
      function getCanvasElement() {
        try {
          return document.createElement("canvas");
        } catch (e) {
          throw new Error("You need to specify a canvas element");
        }
      }
      exports.render = function render(qrData, canvas, options) {
        let opts = options;
        let canvasEl = canvas;
        if (typeof opts === "undefined" && (!canvas || !canvas.getContext)) {
          opts = canvas;
          canvas = void 0;
        }
        if (!canvas) {
          canvasEl = getCanvasElement();
        }
        opts = Utils.getOptions(opts);
        const size = Utils.getImageWidth(qrData.modules.size, opts);
        const ctx = canvasEl.getContext("2d");
        const image = ctx.createImageData(size, size);
        Utils.qrToImageData(image.data, qrData, opts);
        clearCanvas(ctx, canvasEl, size);
        ctx.putImageData(image, 0, 0);
        return canvasEl;
      };
      exports.renderToDataURL = function renderToDataURL(qrData, canvas, options) {
        let opts = options;
        if (typeof opts === "undefined" && (!canvas || !canvas.getContext)) {
          opts = canvas;
          canvas = void 0;
        }
        if (!opts) opts = {};
        const canvasEl = exports.render(qrData, canvas, opts);
        const type = opts.type || "image/png";
        const rendererOpts = opts.rendererOpts || {};
        return canvasEl.toDataURL(type, rendererOpts.quality);
      };
    }
  });

  // node_modules/qrcode/lib/renderer/svg-tag.js
  var require_svg_tag = __commonJS({
    "node_modules/qrcode/lib/renderer/svg-tag.js"(exports) {
      var Utils = require_utils2();
      function getColorAttrib(color, attrib) {
        const alpha = color.a / 255;
        const str = attrib + '="' + color.hex + '"';
        return alpha < 1 ? str + " " + attrib + '-opacity="' + alpha.toFixed(2).slice(1) + '"' : str;
      }
      function svgCmd(cmd, x, y) {
        let str = cmd + x;
        if (typeof y !== "undefined") str += " " + y;
        return str;
      }
      function qrToPath(data, size, margin) {
        let path = "";
        let moveBy = 0;
        let newRow = false;
        let lineLength = 0;
        for (let i = 0; i < data.length; i++) {
          const col = Math.floor(i % size);
          const row = Math.floor(i / size);
          if (!col && !newRow) newRow = true;
          if (data[i]) {
            lineLength++;
            if (!(i > 0 && col > 0 && data[i - 1])) {
              path += newRow ? svgCmd("M", col + margin, 0.5 + row + margin) : svgCmd("m", moveBy, 0);
              moveBy = 0;
              newRow = false;
            }
            if (!(col + 1 < size && data[i + 1])) {
              path += svgCmd("h", lineLength);
              lineLength = 0;
            }
          } else {
            moveBy++;
          }
        }
        return path;
      }
      exports.render = function render(qrData, options, cb) {
        const opts = Utils.getOptions(options);
        const size = qrData.modules.size;
        const data = qrData.modules.data;
        const qrcodesize = size + opts.margin * 2;
        const bg = !opts.color.light.a ? "" : "<path " + getColorAttrib(opts.color.light, "fill") + ' d="M0 0h' + qrcodesize + "v" + qrcodesize + 'H0z"/>';
        const path = "<path " + getColorAttrib(opts.color.dark, "stroke") + ' d="' + qrToPath(data, size, opts.margin) + '"/>';
        const viewBox = 'viewBox="0 0 ' + qrcodesize + " " + qrcodesize + '"';
        const width = !opts.width ? "" : 'width="' + opts.width + '" height="' + opts.width + '" ';
        const svgTag = '<svg xmlns="http://www.w3.org/2000/svg" ' + width + viewBox + ' shape-rendering="crispEdges">' + bg + path + "</svg>\n";
        if (typeof cb === "function") {
          cb(null, svgTag);
        }
        return svgTag;
      };
    }
  });

  // node_modules/qrcode/lib/browser.js
  var require_browser = __commonJS({
    "node_modules/qrcode/lib/browser.js"(exports) {
      var canPromise = require_can_promise();
      var QRCode = require_qrcode();
      var CanvasRenderer = require_canvas();
      var SvgRenderer = require_svg_tag();
      function renderCanvas(renderFunc, canvas, text, opts, cb) {
        const args = [].slice.call(arguments, 1);
        const argsNum = args.length;
        const isLastArgCb = typeof args[argsNum - 1] === "function";
        if (!isLastArgCb && !canPromise()) {
          throw new Error("Callback required as last argument");
        }
        if (isLastArgCb) {
          if (argsNum < 2) {
            throw new Error("Too few arguments provided");
          }
          if (argsNum === 2) {
            cb = text;
            text = canvas;
            canvas = opts = void 0;
          } else if (argsNum === 3) {
            if (canvas.getContext && typeof cb === "undefined") {
              cb = opts;
              opts = void 0;
            } else {
              cb = opts;
              opts = text;
              text = canvas;
              canvas = void 0;
            }
          }
        } else {
          if (argsNum < 1) {
            throw new Error("Too few arguments provided");
          }
          if (argsNum === 1) {
            text = canvas;
            canvas = opts = void 0;
          } else if (argsNum === 2 && !canvas.getContext) {
            opts = text;
            text = canvas;
            canvas = void 0;
          }
          return new Promise(function(resolve, reject) {
            try {
              const data = QRCode.create(text, opts);
              resolve(renderFunc(data, canvas, opts));
            } catch (e) {
              reject(e);
            }
          });
        }
        try {
          const data = QRCode.create(text, opts);
          cb(null, renderFunc(data, canvas, opts));
        } catch (e) {
          cb(e);
        }
      }
      exports.create = QRCode.create;
      exports.toCanvas = renderCanvas.bind(null, CanvasRenderer.render);
      exports.toDataURL = renderCanvas.bind(null, CanvasRenderer.renderToDataURL);
      exports.toString = renderCanvas.bind(null, function(data, _, opts) {
        return SvgRenderer.render(data, opts);
      });
    }
  });

  // web/cad-browser.js
  var { normalize } = require_cadnorm();
  var { DxfParser } = require_bundle2();
  function decodeDxf(u8) {
    const head = new TextDecoder("latin1").decode(u8.subarray(0, 2e4));
    const ver = (head.match(/\$ACADVER\s*\r?\n\s*1\s*\r?\n\s*(AC\d+)/) || [])[1] || "";
    const cp = (head.match(/\$DWGCODEPAGE\s*\r?\n\s*3\s*\r?\n\s*(\S+)/) || [])[1] || "";
    if (ver >= "AC1021") return new TextDecoder("utf-8").decode(u8);
    const m = cp.match(/ANSI_(\d+)/i);
    try {
      return new TextDecoder("windows-" + (m ? m[1] : "1252")).decode(u8);
    } catch (e) {
      return new TextDecoder("latin1").decode(u8);
    }
  }
  function parseDXF(text) {
    return normalize(new DxfParser({ thumbnailImageFormat: "hex" }).parseSync(text), "dxf");
  }
  async function parseDWG(u8) {
    const m = await import(new URL("./libredwg/dist/libredwg-web.js", location.href).href);
    const lib = await m.LibreDwg.create(new URL("./libredwg/wasm/", location.href).href);
    const dwg = lib.dwg_read_data(u8, m.Dwg_File_Type.DWG);
    if (!dwg) throw new Error("libredwg kh\xF4ng \u0111\u1ECDc \u0111\u01B0\u1EE3c file");
    const db = lib.convert(dwg);
    try {
      lib.dwg_free(dwg);
    } catch (e) {
    }
    return normalize(db, "dwg");
  }
  async function parseCadFile(u8, name) {
    if (/\.dwg$/i.test(name)) return { name, kind: "dwg", model: await parseDWG(u8) };
    const text = decodeDxf(u8);
    try {
      const model = parseDXF(text);
      if (model.entities.length) return { name, kind: "dxf", model };
    } catch (e) {
      console.warn("dxf-json:", e);
    }
    return { name, kind: "dxf", text, fallback: true };
  }
  window.CADWEB = { parseCadFile, decodeDxf };
  window.QRCode = require_browser();
})();
