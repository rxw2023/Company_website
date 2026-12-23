import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MEGA_GROUPS,
  MEGA_PRODUCT_COUNT,
  MEGA_BRANDS,
} from '../data/megaMenu';

/**
 * 顶部「产品」悬停大菜单（线上 2026-12 版新增）
 *
 * 三栏：一级品类 → 二级子类 → 该类产品卡片；底部按品牌查看、查看全部产品。
 * 打开/关闭的定时器由 Navigation 管理（鼠标进入按钮/菜单保持，离开 180ms 后关）。
 */
interface ProductMegaMenuProps {
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export default function ProductMegaMenu({
  onClose,
  onMouseEnter,
  onMouseLeave,
}: ProductMegaMenuProps) {
  const [groupId, setGroupId] = useState(MEGA_GROUPS[0]?.id ?? '');
  const [columnIndex, setColumnIndex] = useState(0);
  const group = MEGA_GROUPS.find((g) => g.id === groupId) ?? MEGA_GROUPS[0];
  if (!group) return null;
  const column = group.columns[columnIndex] ?? group.columns[0];
  if (!column) return null;

  const selectGroup = (id: string) => {
    if (id === group.id) return;
    setGroupId(id);
    setColumnIndex(0);
  };

  return (
    <div
      className="hd-pmm-wrap"
      style={{
        position: 'fixed',
        top: 'var(--nav-h)',
        left: 0,
        right: 0,
        zIndex: 120,
        display: 'flex',
        justifyContent: 'center',
        padding: '0 20px',
        pointerEvents: 'none',
      }}
    >
      <style>{`
        .hd-pmm-group { transition: background 0.15s, color 0.15s; }
        .hd-pmm-group:hover { background: var(--warm-card-hover); }
        .hd-pmm-group.is-active { background: var(--warm-ink); color: #ffffff; }
        .hd-pmm-group.is-active .hd-pmm-sub,
        .hd-pmm-group.is-active .hd-pmm-num { color: rgba(255,255,255,0.62); }
        .hd-pmm-col { transition: background 0.15s; }
        .hd-pmm-col:hover { background: var(--warm-card-hover); }
        .hd-pmm-col.is-active { background: var(--warm-surface); }
        .hd-pmm-card { transition: border-color 0.15s, background 0.15s; }
        .hd-pmm-card:hover { border-color: var(--warm-primary); background: var(--warm-card-hover); }
        .hd-pmm-link { transition: color 0.15s; }
        .hd-pmm-link:hover { color: var(--warm-primary); }
      `}</style>
      <div
        role="menu"
        aria-label="产品分类导航"
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        style={{
          pointerEvents: 'auto',
          width: 940,
          maxWidth: '100%',
          background: '#ffffff',
          border: '1px solid var(--warm-hairline)',
          borderRadius: 24,
          boxShadow: '0 20px 40px rgba(0,0,0,0.12)',
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: '208px 216px minmax(0, 1fr)',
          minHeight: 372,
          fontFamily: 'inherit',
        }}
      >
        {/* 一级品类 */}
        <div
          role="group"
          aria-label="产品品类"
          style={{
            background: 'var(--warm-surface)',
            borderRight: '1px solid var(--warm-hairline)',
            padding: '10px 8px',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          {MEGA_GROUPS.map((g) => {
            const active = g.id === group.id;
            return (
              <button
                key={g.id}
                type="button"
                role="menuitem"
                className={`hd-pmm-group${active ? ' is-active' : ''}`}
                aria-current={active ? 'true' : undefined}
                onMouseEnter={() => selectGroup(g.id)}
                onFocus={() => selectGroup(g.id)}
                onClick={() => selectGroup(g.id)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--warm-ink)',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <span style={{ minWidth: 0 }}>
                  <span
                    style={{
                      display: 'block',
                      fontSize: 14,
                      fontWeight: 500,
                      lineHeight: 1.4,
                    }}
                  >
                    {g.label}
                  </span>
                  <span
                    className="hd-pmm-sub"
                    style={{
                      display: 'block',
                      fontSize: 11,
                      letterSpacing: 0.3,
                      color: 'var(--warm-muted)',
                      marginTop: 2,
                    }}
                  >
                    {g.en}
                  </span>
                </span>
                <span
                  className="hd-pmm-num"
                  style={{
                    fontSize: 12,
                    color: 'var(--warm-muted)',
                    flexShrink: 0,
                  }}
                >
                  {g.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* 二级子类 */}
        <div
          role="group"
          aria-label={`${group.label}的子类`}
          style={{
            borderRight: '1px solid var(--warm-hairline)',
            padding: '10px 8px',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          {group.columns.map((c, i) => {
            const active = i === columnIndex;
            return (
              <button
                key={c.id}
                type="button"
                role="menuitem"
                className={`hd-pmm-col${active ? ' is-active' : ''}`}
                aria-current={active ? 'true' : undefined}
                onMouseEnter={() => setColumnIndex(i)}
                onFocus={() => setColumnIndex(i)}
                onClick={() => setColumnIndex(i)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--warm-ink)',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <span style={{ fontSize: 14, fontWeight: active ? 500 : 400 }}>
                  {c.label}
                </span>
                <span
                  style={{ fontSize: 12, color: 'var(--warm-muted)', flexShrink: 0 }}
                >
                  {c.items.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* 产品卡片 */}
        <div style={{ padding: '14px 16px 12px', minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <span style={{ fontSize: 15, fontWeight: 500, color: 'var(--warm-ink)' }}>
                {column.label}
              </span>
              <span style={{ fontSize: 12, color: 'var(--warm-muted)', marginLeft: 8 }}>
                {group.label}
              </span>
            </div>
            <span style={{ fontSize: 12, color: 'var(--warm-muted)', flexShrink: 0 }}>
              {column.items.length} 款
            </span>
          </div>
          {group.blurb && (
            <p
              style={{
                margin: '4px 0 12px',
                fontSize: 12,
                lineHeight: 1.6,
                color: 'var(--warm-muted)',
              }}
            >
              {group.blurb}
            </p>
          )}
          <div>
            {column.items.map((d) => (
              <Link
                key={d.id}
                to={d.href}
                role="menuitem"
                onClick={onClose}
                className="hd-pmm-card"
                style={{
                  display: 'block',
                  textDecoration: 'none',
                  background: '#ffffff',
                  border: '1px solid var(--warm-hairline)',
                  borderRadius: 14,
                  padding: '12px 14px',
                  marginBottom: 8,
                }}
              >
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: 'var(--warm-ink)',
                    lineHeight: 1.45,
                  }}
                >
                  {d.name}
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12,
                    color: 'var(--warm-muted)',
                    marginTop: 2,
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: d.brandColor,
                      flexShrink: 0,
                    }}
                  />
                  {d.brandName} · 型号 {d.model}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* 底栏 */}
        <div
          style={{
            gridColumn: '1 / -1',
            borderTop: '1px solid var(--warm-hairline)',
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            fontSize: 12,
            color: 'var(--warm-muted)',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 14,
            }}
          >
            <span>共 {MEGA_PRODUCT_COUNT} 款产品</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
              <span style={{ color: 'var(--warm-muted)' }}>按品牌查看</span>
              {MEGA_BRANDS.map((b) => (
                <Link
                  key={b.id}
                  to={b.href}
                  onClick={onClose}
                  className="hd-pmm-link"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    color: 'var(--warm-body)',
                    textDecoration: 'none',
                    fontWeight: 500,
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: b.color,
                    }}
                  />
                  {b.label}
                </Link>
              ))}
            </span>
          </span>
          <Link
            to="/products"
            onClick={onClose}
            className="hd-pmm-link"
            style={{ color: 'var(--warm-primary)', textDecoration: 'none', fontWeight: 500 }}
          >
            查看全部产品 →
          </Link>
        </div>
      </div>
    </div>
  );
}
