Background.
Full viewport gradient: background: linear-gradient(135deg, #E8F0FE 0%, #EFF6FF 40%, #F0F9FF 70%, #E0F2FE 100%). Fixed, doesn't scroll. This sits behind everything.
Glass panels.
background: rgba(255, 255, 255, 0.7), backdrop-filter: blur(12px), border: 1px solid rgba(255, 255, 255, 0.8), box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06). This is the core glass recipe. Use on: sidebar, top bar, tab row, filter bar, detail panel, any card.
Table area specifically.
Table container gets the glass treatment. Individual rows stay white/solid — background: rgba(255, 255, 255, 0.9) for default, rgba(239, 246, 255, 0.95) for hover, rgba(219, 234, 254, 0.95) for selected. Rows need opacity close to 1 — readability over aesthetics in a data table.
Sidebar.
background: rgba(27, 58, 92, 0.85), backdrop-filter: blur(16px), border-right: 1px solid rgba(255, 255, 255, 0.15). Dark glass. Active icon gets background: rgba(37, 99, 235, 0.3) with a border-radius: 10px pill. Icon itself stays white.
Top bar.
background: rgba(255, 255, 255, 0.6), backdrop-filter: blur(12px), border-bottom: 1px solid rgba(255, 255, 255, 0.8). Lighter glass than sidebar.
Bulk action bar.
background: rgba(255, 255, 255, 0.85), backdrop-filter: blur(8px), border-bottom: 1px solid rgba(37, 99, 235, 0.15). Slight blue tint to the border to signal selection state.
Filter chips.
background: rgba(37, 99, 235, 0.08), border: 1px solid rgba(37, 99, 235, 0.2), backdrop-filter: blur(4px). Active filter chip: background: rgba(37, 99, 235, 0.15), border-color: #2563EB.
Detail panel.
background: rgba(255, 255, 255, 0.75), backdrop-filter: blur(20px), border-left: 1px solid rgba(255, 255, 255, 0.8), box-shadow: -8px 0 32px rgba(0, 0, 0, 0.08). Heavier blur than other panels — it's the focal element when open.
Buttons.
Primary: background: rgba(37, 99, 235, 0.9), backdrop-filter: blur(4px), white text. On hover: background: rgba(37, 99, 235, 1). Secondary/ghost: background: rgba(255, 255, 255, 0.6), border: 1px solid rgba(0, 0, 0, 0.12), backdrop-filter: blur(4px).
Left border row indicators.
Keep these solid — not glass. border-left: 3px solid #2563EB for known contact. border-left: 3px solid #EA580C for open deal. border-left: 3px solid #6B7280 for unknown. border-left: 3px solid #16A34A for won. Solid colour against the glass rows creates the right contrast pop.