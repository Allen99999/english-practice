lab 頁面用的第三方程式（2026-12-18 從 unpkg 改成放在本站：和正式網站同網域，外部 CDN 被竄改就讀得到老師代碼）。
檔案和 unpkg、jsDelivr 的版本逐位元組比對過，相同。
- three 0.170.0（MIT）：three/three.module.min.js、addons/loaders/SVGLoader.js、addons/controls/OrbitControls.js
- clipper-lib 6.4.2（BSL-1.0）：clipper.js
升級時照同樣方式下載、比對，不要改回外部網址。
