import {
  ArrowUpRight,
  Check,
  ChefHat,
  ExternalLink,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  Trophy,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { PortfolioProject } from '../types/nexo';

interface PortfolioDemoModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
  onRequestSimilar: (siteType: string) => void;
}

function RestaurantDemo() {
  const [category, setCategory] = useState<'Entradas' | 'Principais' | 'Sobremesas'>('Principais');
  const [guests, setGuests] = useState(2);
  const [time, setTime] = useState('20:00');
  const [reserved, setReserved] = useState(false);

  const menu = {
    Entradas: [
      { name: 'Tartar de Beterraba Defumada', note: 'Coalhada seca e crocante de sementes' },
      { name: 'Polenta Cremosa na Brasa', note: 'Cogumelos salteados e azeite de ervas' },
    ],
    Principais: [
      { name: 'Corte Ancho Maturado na Brasa', note: 'Purê de mandioca assada e chimichurri da casa' },
      { name: 'Robalo Grelhado em Lenha Frutífera', note: 'Legumes tostados e molho cítrico' },
    ],
    Sobremesas: [
      { name: 'Torta Tostada de Chocolate 70%', note: 'Flor de sal e creme inglês de baunilha' },
      { name: 'Abacaxi Caramelizado no Fogo', note: 'Sorvete artesanal de coco queimado' },
    ],
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="h-4 w-4 text-[#FF6900]" />
            <h4 className="font-display text-lg font-semibold text-white">
              Brasa Nobre · Cardápio Sazonal
            </h4>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['Entradas', 'Principais', 'Sobremesas'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                category === cat
                  ? 'bg-[#FF6900] text-white'
                  : 'bg-[#080808] text-neutral-300 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {menu[category].map((dish) => (
            <div
              key={dish.name}
              className="rounded-xl border border-white/10 bg-[#080808] p-4"
            >
              <p className="font-medium text-white">{dish.name}</p>
              <p className="mt-1 text-xs text-neutral-400">{dish.note}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl border border-white/10 bg-[#080808] p-5">
        <h4 className="font-display text-base font-semibold text-white">
          Simulador de Reserva de Mesa
        </h4>
        <p className="mt-1 text-xs text-neutral-400">
          Experimente a interação que um restaurante oferece aos visitantes.
        </p>

        <div className="mt-4 space-y-4">
          <div>
            <label className="block text-xs text-neutral-400">Pessoas na mesa</label>
            <div className="mt-1.5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setReserved(false);
                  setGuests((g) => Math.max(1, g - 1));
                }}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#181818] text-white hover:border-[#FF6900]"
                aria-label="Diminuir pessoas"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="font-mono-tabular text-base font-semibold text-white">
                {guests}
              </span>
              <button
                type="button"
                onClick={() => {
                  setReserved(false);
                  setGuests((g) => Math.min(12, g + 1));
                }}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#181818] text-white hover:border-[#FF6900]"
                aria-label="Aumentar pessoas"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs text-neutral-400">Horário desejado</label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {['19:00', '20:00', '21:30'].map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => {
                    setReserved(false);
                    setTime(slot);
                  }}
                  className={`rounded-lg border py-2 font-mono-tabular text-xs font-medium ${
                    time === slot
                      ? 'border-[#FF6900] bg-[#FF6900]/15 text-[#FF6900]'
                      : 'border-white/10 bg-[#181818] text-neutral-300'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setReserved(true)}
            className="w-full rounded-xl bg-[#FF6900] py-2.5 text-xs font-semibold text-white hover:bg-[#e55e00] transition-colors"
          >
            Simular confirmação de reserva
          </button>

          {reserved && (
            <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
              Mesa simulada para {guests} pessoa(s) às {time}. Em um site real, esta reserva seria
              enviada diretamente ao sistema do restaurante.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function CorporateDemo() {
  const [division, setDivision] = useState<'estrategia' | 'engenharia' | 'sustentabilidade'>(
    'estrategia'
  );

  const divisions = {
    estrategia: {
      title: 'Planejamento & Arquitetura Corporativa',
      summary:
        'Estruturação de projetos de alta complexidade com governança técnica, cronogramas auditáveis e relatórios executivos.',
      deliverables: ['Estudos de viabilidade', 'Coordenação multidisciplinar', 'Relatórios digitais'],
    },
    engenharia: {
      title: 'Engenharia Estrutural & Obra Limpa',
      summary:
        'Execução precisa com acompanhamento em campo integrado a painéis digitais de progresso para investidores.',
      deliverables: ['Modelagem BIM', 'Controle de qualidade', 'Portal do cliente'],
    },
    sustentabilidade: {
      title: 'Eficiência Energética & Certificações',
      summary:
        'Diagnóstico ambiental e soluções construtivas que reduzem consumo hídrico e energético em empreendimentos.',
      deliverables: ['Auditoria térmica', 'Gestão de resíduos', 'Indicadores ESG'],
    },
  };

  const active = divisions[division];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {[
          { id: 'estrategia', label: '01. Planejamento' },
          { id: 'engenharia', label: '02. Engenharia' },
          { id: 'sustentabilidade', label: '03. Eficiência ESG' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setDivision(tab.id as typeof division)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              division === tab.id
                ? 'bg-[#FF6900] text-white'
                : 'bg-[#080808] text-neutral-300 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-white/10 bg-[#080808] p-6">
        <p className="text-xs font-medium text-[#FF6900]">Vértice Engenharia · Frente Selecionada</p>
        <h4 className="font-display mt-2 text-xl font-bold text-white">{active.title}</h4>
        <p className="mt-3 text-sm leading-relaxed text-neutral-300">{active.summary}</p>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {active.deliverables.map((item) => (
            <div
              key={item}
              className="rounded-lg border border-white/10 bg-[#181818] px-3.5 py-2.5 text-xs font-medium text-neutral-200"
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChampionshipDemo() {
  const [round, setRound] = useState<'Rodada 07' | 'Rodada 08'>('Rodada 07');

  const standings = [
    { pos: 1, team: 'Atlético Norte', j: 7, v: 6, e: 1, d: 0, pts: 19 },
    { pos: 2, team: 'Real Vértice', j: 7, v: 5, e: 1, d: 1, pts: 16 },
    { pos: 3, team: 'União Sul FC', j: 7, v: 4, e: 2, d: 1, pts: 14 },
    { pos: 4, team: 'Esporte Horizonte', j: 7, v: 3, e: 1, d: 3, pts: 10 },
  ];

  const matches = {
    'Rodada 07': [
      { home: 'Atlético Norte', score: '3 × 1', away: 'Esporte Horizonte' },
      { home: 'Real Vértice', score: '2 × 2', away: 'União Sul FC' },
    ],
    'Rodada 08': [
      { home: 'União Sul FC', score: '19:30', away: 'Atlético Norte' },
      { home: 'Esporte Horizonte', score: '21:00', away: 'Real Vértice' },
    ],
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7 overflow-x-auto rounded-xl border border-white/10 bg-[#080808] p-4">
        <div className="mb-3 flex items-center gap-2">
          <Trophy className="h-4 w-4 text-[#FF6900]" />
          <h4 className="font-display text-sm font-semibold text-white">
            Copa Metropolitana · Classificação Demonstrativa
          </h4>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 text-neutral-400">
            <tr>
              <th className="py-2 pr-3">#</th>
              <th className="py-2 pr-3">Equipe</th>
              <th className="py-2 px-2 text-right">J</th>
              <th className="py-2 px-2 text-right">V</th>
              <th className="py-2 px-2 text-right">E</th>
              <th className="py-2 pl-2 text-right">PTS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-mono-tabular">
            {standings.map((row) => (
              <tr key={row.team} className="text-neutral-200">
                <td className="py-2.5 pr-3 text-[#FF6900]">{row.pos}</td>
                <td className="py-2.5 pr-3 font-sans font-medium text-white">{row.team}</td>
                <td className="py-2.5 px-2 text-right">{row.j}</td>
                <td className="py-2.5 px-2 text-right">{row.v}</td>
                <td className="py-2.5 px-2 text-right">{row.e}</td>
                <td className="py-2.5 pl-2 text-right font-semibold text-white">{row.pts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="lg:col-span-5 rounded-xl border border-white/10 bg-[#080808] p-4">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-display text-sm font-semibold text-white">Jogos da Rodada</h4>
          <div className="flex gap-1">
            {(['Rodada 07', 'Rodada 08'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRound(r)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                  round === r ? 'bg-[#FF6900] text-white' : 'bg-[#181818] text-neutral-300'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {matches[round].map((m) => (
            <div
              key={`${m.home}-${m.away}`}
              className="flex items-center justify-between rounded-lg border border-white/10 bg-[#181818] px-3.5 py-3 text-xs"
            >
              <span className="font-medium text-white">{m.home}</span>
              <span className="font-mono-tabular font-semibold text-[#FF6900]">{m.score}</span>
              <span className="font-medium text-white text-right">{m.away}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RecipesDemo() {
  const [servings, setServings] = useState(2);
  const [checked, setChecked] = useState<string[]>([]);

  const baseIngredients = [
    { id: 'flour', label: 'g de farinha de trigo peneirada', basePerServing: 120 },
    { id: 'cocoa', label: 'g de cacau em pó 100%', basePerServing: 25 },
    { id: 'milk', label: 'ml de leite integral morno', basePerServing: 90 },
    { id: 'eggs', label: 'ovo(s) em temperatura ambiente', basePerServing: 1 },
  ];

  const toggleItem = (id: string) => {
    setChecked((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  return (
    <div className="rounded-xl border border-white/10 bg-[#080808] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <ChefHat className="h-5 w-5 text-[#FF6900]" />
          <div>
            <h4 className="font-display text-base font-semibold text-white">
              Bolo Úmido de Cacau da Família
            </h4>
            <p className="text-xs text-neutral-400">
              Exemplo de site pessoal para organizar receitas com cálculo automático
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-neutral-400">Porções:</span>
          {[2, 4, 6].map((qty) => (
            <button
              key={qty}
              type="button"
              onClick={() => setServings(qty)}
              className={`rounded-lg px-3 py-1.5 font-mono-tabular text-xs font-semibold ${
                servings === qty
                  ? 'bg-[#FF6900] text-white'
                  : 'bg-[#181818] text-neutral-300 hover:text-white'
              }`}
            >
              {qty}x
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {baseIngredients.map((item) => {
          const isDone = checked.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleItem(item.id)}
              className={`flex w-full items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${
                isDone
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-neutral-400 line-through'
                  : 'border-white/10 bg-[#181818] text-white hover:border-[#FF6900]/40'
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded border ${
                  isDone ? 'border-emerald-400 bg-emerald-500 text-black' : 'border-white/25'
                }`}
              >
                {isDone && <Check className="h-3.5 w-3.5" />}
              </span>
              <span>
                <strong className="font-mono-tabular text-[#FF6900]">
                  {item.basePerServing * servings}
                </strong>{' '}
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function EcommerceDemo() {
  const products = [
    { id: 'lamp', name: 'Luminária Monolith Matte', variant: 'Preto Anodizado', price: 420 },
    { id: 'desk', name: 'Organizador Modular Oak', variant: 'Nogueira Escura', price: 290 },
  ];

  const [cart, setCart] = useState<{ id: string; name: string; price: number; qty: number }[]>([
    { id: 'lamp', name: 'Luminária Monolith Matte', price: 420, qty: 1 },
  ]);

  const addItem = (p: (typeof products)[number]) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === p.id);
      if (existing) {
        return prev.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { id: p.id, name: p.name, price: p.price, qty: 1 }];
    });
  };

  const removeItem = (id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const total = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7 space-y-3">
        <p className="text-xs text-neutral-400">
          Catálogo conceitual (valores ilustrativos apenas para demonstração do carrinho)
        </p>
        {products.map((p) => (
          <div
            key={p.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#080808] p-4"
          >
            <div>
              <p className="font-medium text-white">{p.name}</p>
              <p className="text-xs text-neutral-400">
                {p.variant} · R$ {p.price},00 (ilustrativo)
              </p>
            </div>
            <button
              type="button"
              onClick={() => addItem(p)}
              className="rounded-lg bg-[#FF6900] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#e55e00]"
            >
              Adicionar ao carrinho
            </button>
          </div>
        ))}
      </div>

      <div className="lg:col-span-5 rounded-xl border border-white/10 bg-[#080808] p-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#FF6900]" />
            <h4 className="font-display text-sm font-semibold text-white">Carrinho Ao Vivo</h4>
          </div>
          <span className="font-mono-tabular text-xs text-neutral-400">
            {cart.reduce((a, b) => a + b.qty, 0)} item(ns)
          </span>
        </div>

        <div className="mt-3 space-y-2.5">
          {cart.length === 0 ? (
            <p className="py-4 text-center text-xs text-neutral-400">Carrinho vazio</p>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-lg bg-[#181818] px-3 py-2 text-xs"
              >
                <div>
                  <p className="font-medium text-white">{item.name}</p>
                  <p className="font-mono-tabular text-neutral-400">
                    {item.qty} × R$ {item.price},00
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="p-1.5 text-neutral-400 hover:text-red-400"
                  aria-label="Remover item"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-sm">
          <span className="text-neutral-300">Subtotal ilustrativo</span>
          <span className="font-mono-tabular font-bold text-[#FF6900]">R$ {total},00</span>
        </div>
      </div>
    </div>
  );
}

function AdminSystemDemo() {
  const [search, setSearch] = useState('');
  const [rows, setRows] = useState([
    { id: 'OP-104', unit: 'Unidade Centro', owner: 'Logística', status: 'Em andamento' },
    { id: 'OP-105', unit: 'Unidade Leste', owner: 'Atendimento', status: 'Concluído' },
    { id: 'OP-106', unit: 'Unidade Sul', owner: 'Financeiro', status: 'Pendente' },
  ]);

  const cycleStatus = (id: string) => {
    const order = ['Pendente', 'Em andamento', 'Concluído'];
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const next = order[(order.indexOf(row.status) + 1) % order.length];
        return { ...row, status: next };
      })
    );
  };

  const filtered = rows.filter(
    (r) =>
      r.id.toLowerCase().includes(search.toLowerCase()) ||
      r.unit.toLowerCase().includes(search.toLowerCase()) ||
      r.owner.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="rounded-xl border border-white/10 bg-[#080808] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <h4 className="font-display text-sm font-semibold text-white">
          Nexo Ops · Controle Operacional Simulado
        </h4>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar operação..."
            className="rounded-lg border border-white/10 bg-[#181818] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-neutral-500 focus:border-[#FF6900] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-neutral-400">
            <tr>
              <th className="py-2 pr-3">Código</th>
              <th className="py-2 pr-3">Setor</th>
              <th className="py-2 pr-3">Área</th>
              <th className="py-2 text-right">Status (clique para alternar)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filtered.map((row) => (
              <tr key={row.id}>
                <td className="py-2.5 pr-3 font-mono-tabular text-[#FF6900]">{row.id}</td>
                <td className="py-2.5 pr-3 text-white">{row.unit}</td>
                <td className="py-2.5 pr-3 text-neutral-300">{row.owner}</td>
                <td className="py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => cycleStatus(row.id)}
                    className="rounded-md border border-white/15 bg-[#181818] px-2.5 py-1 text-[11px] font-medium text-white hover:border-[#FF6900]"
                  >
                    {row.status}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PortfolioDemoModal({
  project,
  onClose,
  onRequestSimilar,
}: PortfolioDemoModalProps) {
  if (!project) return null;

  const mapSiteType = (cat: string) => {
    switch (cat) {
      case 'Empresarial':
        return 'Site empresarial';
      case 'Pessoal':
        return 'Site pessoal';
      case 'E-commerce':
        return 'Loja virtual';
      case 'Sistemas':
        return 'Sistema personalizado';
      case 'Esportivo':
        return 'Site esportivo';
      default:
        return 'Projeto personalizado';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/15 bg-[#181818] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="text-xs font-medium text-[#FF6900]">
              {project.isDemo
                ? `Demonstração Interativa · ${project.category}`
                : `Projeto de Portfólio · ${project.category}`}
            </p>
            <h3 id="demo-modal-title" className="font-display mt-1 text-2xl font-bold text-white">
              {project.title}
            </h3>
            <p className="mt-2 text-sm text-neutral-300">{project.description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#080808] text-neutral-300 hover:border-[#FF6900] hover:text-white"
            aria-label="Fechar demonstração"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="my-6">
          {project.demoType === 'restaurant' && <RestaurantDemo />}
          {project.demoType === 'corporate' && <CorporateDemo />}
          {project.demoType === 'championship' && <ChampionshipDemo />}
          {project.demoType === 'recipes' && <RecipesDemo />}
          {project.demoType === 'ecommerce' && <EcommerceDemo />}
          {project.demoType === 'admin_system' && <AdminSystemDemo />}
          {project.demoType === 'external' && (
            <div className="rounded-xl border border-white/10 bg-[#080808] p-6 text-center">
              <p className="text-sm text-neutral-300">
                Projeto publicado cadastrado pela administração da Nexo Futuro.
              </p>
              {project.liveUrl && /^https?:\/\//i.test(project.liveUrl) && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#FF6900] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e55e00]"
                >
                  <span>Visitar projeto publicado</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
          <p className="text-xs text-neutral-400">
            {project.isDemo
              ? 'Este ambiente é uma demonstração interativa criada para ilustrar possibilidades reais de entrega.'
              : project.technologies.join(' · ')}
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestSimilar(mapSiteType(project.category));
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF6900] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e55e00]"
          >
            <span>Solicitar projeto neste formato</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
