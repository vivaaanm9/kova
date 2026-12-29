import React, { useState, useMemo } from 'react';
import { Coins, Check, ShoppingBag, Sparkles, History } from 'lucide-react';
import { STORE_CATEGORIES, STORE_ITEMS } from '../../constants/store';
import { useApp } from '../../contexts/AppContext';
import { Button, Badge, Modal } from '../../components/common/UIPrimitives';

export function StorePage() {
  const { state, purchaseStoreItem, equipStoreItem } = useApp();
  const [category, setCategory] = useState('All');
  const [confirmItem, setConfirmItem] = useState(null);
  const [showHistory, setShowHistory] = useState(false);

  const items = useMemo(
    () => (category === 'All' ? STORE_ITEMS : STORE_ITEMS.filter((i) => i.category === category)),
    [category]
  );

  const isOwned = (item) =>
    item.category !== 'Power-Ups' && (item.defaultOwned || state.purchasedItems.includes(item.id));

  const isEquipped = (item) => {
    if (item.themeKey) return state.equippedItems.theme === item.themeKey;
    if (item.bgKey) return state.equippedItems.background === item.bgKey;
    if (item.effectKey) return state.equippedItems.effect === item.effectKey;
    return false;
  };

  const handleConfirmPurchase = () => {
    if (!confirmItem) return;
    purchaseStoreItem(confirmItem.id);
    setConfirmItem(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text)] tracking-tight">Reward Store</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Spend earned coins on permanent visual themes, textures, effects, and optional power-ups.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={() => setShowHistory(true)}>
            <History size={14} /> Purchase History ({state.purchaseHistory.length})
          </Button>
          <div className="card-surface px-4 py-2 flex items-center gap-2 font-bold text-base text-[var(--text)]">
            <Coins size={18} className="text-[var(--warning)]" />
            {state.playerWallet.coins.toLocaleString()} Coins
          </div>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {STORE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
              category === cat
                ? 'bg-[var(--text)] text-[var(--surface)]'
                : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => {
          const owned = isOwned(item);
          const equipped = isEquipped(item);
          const affordable = state.playerWallet.coins >= item.price;
          const charges = item.powerUpId ? state.powerUpInventory?.[item.powerUpId] || 0 : 0;

          return (
            <div key={item.id} className="card-surface p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <Badge tone={item.category === 'Power-Ups' ? 'warning' : 'accent'}>{item.category}</Badge>
                  {equipped ? (
                    <Badge tone="success"><Check size={11} /> Equipped</Badge>
                  ) : owned ? (
                    <Badge tone="neutral">Owned</Badge>
                  ) : item.powerUpId ? (
                    <Badge tone="neutral">{charges} in stock</Badge>
                  ) : null}
                </div>

                {item.swatch && (
                  <div className="flex items-center gap-2 pt-1">
                    {item.swatch.map((hex, i) => (
                      <span
                        key={i}
                        className="h-9 flex-1 rounded-xl border border-[var(--border-strong)]/40"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                )}

                {item.bgKey && (
                  <div
                    className={`h-14 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] ${
                      item.bgKey === 'dots'
                        ? 'bg-[radial-gradient(var(--border-strong)_1.5px,transparent_1.5px)] [background-size:14px_14px]'
                        : item.bgKey === 'grid'
                        ? 'bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:18px_18px]'
                        : item.bgKey === 'aurora'
                        ? 'bg-gradient-to-br from-[var(--accent-soft)] via-[var(--surface-muted)] to-[var(--bg-subtle)]'
                        : ''
                    }`}
                  />
                )}

                {item.effectKey && (
                  <div className="h-14 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] flex items-center justify-center gap-2 text-[var(--accent)]">
                    <Sparkles size={18} />
                    <span className="text-xs font-semibold">{item.effectKey.toUpperCase()} Celebration Effect</span>
                  </div>
                )}

                <div>
                  <h3 className="text-base font-semibold text-[var(--text)]">{item.name}</h3>
                  {item.gameName && <p className="text-[11px] font-semibold text-[var(--accent)] mt-0.5">{item.gameName}</p>}
                  <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{item.description}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-3">
                <span className="text-sm font-bold text-[var(--text)] tabular-nums inline-flex items-center gap-1">
                  {item.price === 0 ? 'Free' : (
                    <>
                      <Coins size={14} className="text-[var(--warning)]" /> {item.price}
                    </>
                  )}
                </span>

                {owned ? (
                  <Button
                    variant={equipped ? 'secondary' : 'dark'}
                    size="sm"
                    disabled={equipped}
                    onClick={() => equipStoreItem(item)}
                  >
                    {equipped ? 'Equipped' : 'Equip'}
                  </Button>
                ) : (
                  <Button
                    variant={affordable ? 'primary' : 'secondary'}
                    size="sm"
                    disabled={!affordable}
                    onClick={() => setConfirmItem(item)}
                  >
                    <ShoppingBag size={14} /> {affordable ? 'Buy' : 'Need Coins'}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Purchase Confirmation Modal */}
      <Modal
        open={Boolean(confirmItem)}
        onClose={() => setConfirmItem(null)}
        title="Confirm Purchase"
        subtitle="Your coin balance can never drop below zero."
        maxWidth="max-w-sm"
      >
        {confirmItem && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)]">
              <p className="font-semibold text-[var(--text)]">{confirmItem.name}</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{confirmItem.description}</p>
            </div>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Current balance</span>
                <span className="font-semibold">{state.playerWallet.coins} coins</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Price</span>
                <span className="font-semibold text-[var(--warning)]">−{confirmItem.price} coins</span>
              </div>
              <div className="flex justify-between border-t border-[var(--border)] pt-1.5 font-bold">
                <span>Remaining balance</span>
                <span>{state.playerWallet.coins - confirmItem.price} coins</span>
              </div>
            </div>
            <div className="flex gap-2.5 pt-2">
              <Button variant="secondary" className="flex-1" onClick={() => setConfirmItem(null)}>Cancel</Button>
              <Button variant="primary" className="flex-1" onClick={handleConfirmPurchase}>Confirm Buy</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Purchase History Modal */}
      <Modal open={showHistory} onClose={() => setShowHistory(false)} title="Purchase History" maxWidth="max-w-md">
        {state.purchaseHistory.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)] py-8 text-center">No store purchases recorded yet.</p>
        ) : (
          <div className="space-y-2.5 max-h-80 overflow-y-auto">
            {state.purchaseHistory.map((p) => (
              <div key={p.id} className="p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-[var(--text)]">{p.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">{new Date(p.purchasedAt).toLocaleString()}</p>
                </div>
                <span className="font-semibold text-[var(--warning)]">−{p.price}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
