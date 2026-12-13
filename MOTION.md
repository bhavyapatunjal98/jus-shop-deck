# Motion system

One vocabulary, defined once in `motion.css :root`, read by `motion.js` (window.MOTION) and the widgets.

| Curve | Value | Use |
|---|---|---|
| out | .16,1,.3,1 | anything arriving |
| travel | .65,0,.2,1 | wipes, morphs, reel |
| in | .4,0,1,1 | anything leaving |
| spring | .34,1.4,.64,1 | live widgets only |

| Time | ms | Use |
|---|---|---|
| xs | 160 | micro |
| s | 240 | exits, fades |
| m | 360 | small moves |
| l | 520 | entrances |
| xl | 640 | stage moves |
| hero | 900 | launch |

Stagger 70ms. Text rise 14px. Slide shift 32px.

Rules: arrive on `out`, leave on `in`; flyers fade in place on exit; text exits up 12px; going back never animates; widget choreography (savings, crouton, order card) keeps its approved pacing and only borrows curves.
