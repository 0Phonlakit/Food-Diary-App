import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import type { Food } from '../domain/foods';
import { dayKey, NUTRIENT_KEYS, scale, sum, type Nutrients, type Total } from '../domain/nutrients';
import { resolvePlan, type Plan } from '../domain/targets';
import * as db from './db';

type Data = Awaited<ReturnType<typeof db.loadAll>>;

type Store = Data & {
  today: string;
  // The day being viewed and logged to.
  day: string;
  pickDay: (day: string) => void;
  plan: Plan | null;
  dayEntries: db.Entry[];
  total: Total;
  logged: (kind: db.LogKind) => number;
  saveSettings: (patch: Partial<db.Settings>) => Promise<void>;
  addFoods: (meal: db.Meal, items: { food: Food; grams: number }[]) => Promise<void>;
  resizeEntry: (entry: db.Entry, grams: number) => Promise<void>;
  removeEntry: (id: number) => Promise<void>;
  addLog: (kind: db.LogKind, value: number, note?: string) => Promise<void>;
  removeLog: (id: number) => Promise<void>;
  wipe: () => Promise<void>;
};

const Context = createContext<Store | null>(null);

export function useStore(): Store {
  const store = useContext(Context);
  if (!store) throw new Error('StoreProvider is missing');
  return store;
}

const resize = (nutrients: Nutrients, ratio: number): Nutrients =>
  Object.fromEntries(
    NUTRIENT_KEYS.map((k) => [k, nutrients[k] === null ? null : nutrients[k]! * ratio]),
  ) as Nutrients;

export function StoreProvider({ children, fallback }: { children: ReactNode; fallback: (error: string | null) => ReactNode }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [today, setToday] = useState(() => dayKey(new Date()));

  const reload = useCallback(
    () => db.loadAll().then(setData, (e: unknown) => setError(e instanceof Error ? e.message : String(e))),
    [],
  );
  useEffect(() => {
    void reload();
  }, [reload]);

  // An app left open over midnight must not keep showing yesterday.
  useEffect(() => {
    const refresh = () => setToday(dayKey(new Date()));
    const listener = AppState.addEventListener('change', refresh);
    const timer = setInterval(refresh, 60_000);
    return () => {
      listener.remove();
      clearInterval(timer);
    };
  }, []);

  const value = useMemo<Store | null>(() => {
    if (!data) return null;
    const day = picked ?? today;
    const { profile, kcalOverride } = data.settings;
    const dayEntries = data.entries.filter((e) => e.day === day);
    const run = async (write: Promise<void>) => {
      await write;
      await reload();
    };
    const writeDay = () => picked ?? dayKey(new Date());
    return {
      ...data,
      today,
      day,
      pickDay: (next) => setPicked(next === today ? null : next),
      plan: profile ? resolvePlan(profile, kcalOverride) : null,
      dayEntries,
      total: sum(dayEntries.map((e) => e.nutrients)),
      logged: (kind) => data.logs.filter((l) => l.day === day && l.kind === kind).reduce((s, l) => s + l.value, 0),
      saveSettings: (patch) => run(db.saveSettings({ ...data.settings, ...patch })),
      addFoods: (meal, items) =>
        run(
          db.insertEntries(
            items.map(({ food, grams }) => ({
              day: writeDay(),
              meal,
              foodId: food.id,
              name: food.name,
              grams,
              nutrients: scale(food.per100, grams),
            })),
          ),
        ),
      resizeEntry: (entry, grams) => run(db.updateEntry(entry.id, grams, resize(entry.nutrients, grams / entry.grams))),
      removeEntry: (id) => run(db.deleteEntry(id)),
      addLog: (kind, amount, note = '') => run(db.insertLog({ day: writeDay(), kind, value: amount, note })),
      removeLog: (id) => run(db.deleteLog(id)),
      wipe: () => run(db.wipe()),
    };
  }, [data, reload, picked, today]);

  return value ? <Context.Provider value={value}>{children}</Context.Provider> : <>{fallback(error)}</>;
}
