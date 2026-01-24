import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  FlaskConical, 
  Store, 
  Plus, 
  Trash2, 
  DollarSign,
  Save,
  Package,
  UserCheck,
  LayoutGrid,
  Check,
  Edit2,
  AlertTriangle,
  RefreshCw,
  X,
  FileText,
  Download,
  Link as LinkIcon,
  Phone,
  ArrowRight,
  Loader2,
  Factory,
  Copy
} from 'lucide-react';

// --- FIREBASE IMPORTS ---
import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot,
  query
} from "firebase/firestore";

// --- FIREBASE CONFIG ---
const firebaseConfig = {
  apiKey: "AIzaSyBRylPov1V8wIoh5FyLtHDNag3BzhJ23Rw",
  authDomain: "fabrica-aromatoh.firebaseapp.com",
  projectId: "fabrica-aromatoh",
  storageBucket: "fabrica-aromatoh.firebasestorage.app",
  messagingSenderId: "800008248862",
  appId: "1:800008248862:web:f431f41b1a32c6f5ab180f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- UTILS ---
const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const convertToFactor = (unit) => {
  switch (unit) {
    case 'kg': return 1000;
    case 'l': return 1000;
    case 'm': return 100;
    default: return 1;
  }
};

const getBaseUnitName = (unit) => {
  if (['kg', 'g'].includes(unit)) return 'g';
  if (['l', 'ml'].includes(unit)) return 'ml';
  if (['m', 'cm'].includes(unit)) return 'cm';
  return 'un';
};

// Hook simples para coleções do Firestore
function useFirestoreCollection(collectionName) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, collectionName));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setData(items);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [collectionName]);

  return [data, loading];
}

// --- PRINT GENERATOR ---
const imprimirOrcamento = (orcamento) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return alert('Por favor, permita popups para imprimir.');

  const htmlContent = `
    <html>
      <head>
        <title>Orçamento - ${orcamento.clienteNome}</title>
        <style>
          body { font-family: 'Helvetica', sans-serif; padding: 40px; color: #333; max-width: 800px; margin: 0 auto; }
          .header { background-color: #fce7f3; padding: 30px; border-radius: 8px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
          .logo { font-size: 24px; font-weight: bold; color: #db2777; }
          .meta { text-align: right; color: #666; font-size: 14px; }
          .section { margin-bottom: 30px; }
          .section-title { font-size: 16px; font-weight: bold; color: #db2777; border-bottom: 2px solid #fce7f3; padding-bottom: 5px; margin-bottom: 15px; text-transform: uppercase; }
          .row { display: flex; justify-content: space-between; margin-bottom: 8px; }
          .label { font-weight: bold; color: #555; }
          .total-box { background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin-top: 20px; text-align: right; }
          .total-row { display: flex; justify-content: flex-end; gap: 20px; margin-bottom: 5px; font-size: 14px; }
          .grand-total { font-size: 24px; font-weight: bold; color: #16a34a; margin-top: 10px; }
          .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #999; border-top: 1px solid #eee; padding-top: 20px; }
          table { width: 100%; border-collapse: collapse; }
          th { text-align: left; color: #888; font-size: 12px; padding: 5px 0; border-bottom: 1px solid #eee; }
          td { padding: 8px 0; border-bottom: 1px solid #f9f9f9; }
          .text-right { text-align: right; }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">Fábrica Aromatoh</div>
          <div class="meta">
            <p>Data: ${new Date(orcamento.data).toLocaleDateString()}</p>
            <p>ID: #${orcamento.id.slice(0, 8).toUpperCase()}</p>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Cliente</div>
          <div class="row"><span class="label">Nome:</span> <span>${orcamento.clienteNome}</span></div>
          <div class="row"><span class="label">Contato:</span> <span>${orcamento.clienteContato}</span></div>
        </div>

        <div class="section">
          <div class="section-title">Produto Principal</div>
          <div class="row">
            <span class="label">${orcamento.produtoNome}</span>
            <span>${orcamento.quantidadeItens} unidades</span>
          </div>
        </div>

        ${orcamento.adicionais && orcamento.adicionais.length > 0 ? `
          <div class="section">
            <div class="section-title">Personalização e Adicionais</div>
            <table>
              <thead><tr><th>Item</th><th class="text-right">Qtd</th><th class="text-right">Un</th><th class="text-right">Valor Un.</th><th class="text-right">Total</th></tr></thead>
              <tbody>
                ${orcamento.adicionais.map(ad => `
                  <tr>
                    <td>${ad.nome}</td>
                    <td class="text-right">${ad.quantidade}</td>
                    <td class="text-right">${ad.unidade || 'un'}</td>
                    <td class="text-right">${formatCurrency(ad.precoUnitario)}</td>
                    <td class="text-right">${formatCurrency(ad.precoUnitario * ad.quantidade)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}

        <div class="total-box">
          <div class="total-row">
            <span>Valor Unitário Final:</span>
            <strong>${formatCurrency(orcamento.precoVendaUnitario)}</strong>
          </div>
          <div class="total-row">
            <span>Quantidade:</span>
            <strong>${orcamento.quantidadeItens}</strong>
          </div>
          <div class="grand-total">
            Total: ${formatCurrency(orcamento.precoVendaTotal)}
          </div>
        </div>

        <div class="footer">
          <p>Orçamento válido por 15 dias.</p>
          <p>Gerado por Fábrica Aromatoh System</p>
        </div>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
};

// --- EXTERNAL COMPONENT: EDIT COMPRA MODAL ---
const EditCompraModal = ({ editingCompra, setEditingCompra, onUpdate }) => {
  if (!editingCompra) return null;
  const [localForm, setLocalForm] = useState({...editingCompra});

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl animate-in fade-in zoom-in-95">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-800">Editar Compra</h3>
          <button onClick={() => setEditingCompra(null)} className="text-gray-400 hover:text-gray-600"><X /></button>
        </div>
        <div className="space-y-4">
           <div><label className="text-xs font-bold text-gray-500 uppercase">Material</label><input className="w-full border p-3 rounded-xl bg-gray-50" value={localForm.name} onChange={e => setLocalForm({...localForm, name: e.target.value})} /></div>
           <div className="flex gap-4">
             <div className="flex-1"><label className="text-xs font-bold text-gray-500 uppercase">Preço</label><input type="number" className="w-full border p-3 rounded-xl" value={localForm.price} onChange={e => setLocalForm({...localForm, price: Number(e.target.value)})} /></div>
             <div className="flex-1"><label className="text-xs font-bold text-gray-500 uppercase">Qtd</label><input type="number" className="w-full border p-3 rounded-xl" value={localForm.quantity} onChange={e => setLocalForm({...localForm, quantity: Number(e.target.value)})} /></div>
             <div className="w-24">
               <label className="text-xs font-bold text-gray-500 uppercase">Un</label>
               <select className="w-full border p-3 rounded-xl bg-white" value={localForm.unit} onChange={e => setLocalForm({...localForm, unit: e.target.value})}>
                  <option value="kg">Kg</option>
                  <option value="g">g</option>
                  <option value="l">L</option>
                  <option value="ml">ml</option>
                  <option value="un">Un</option>
                  <option value="m">m</option>
                  <option value="cm">cm</option>
               </select>
             </div>
           </div>
           <button onClick={() => onUpdate(localForm)} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold p-3 rounded-xl mt-2">Salvar Alterações</button>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP COMPONENT ---

export default function App() {
  const [activeTab, setActiveTab] = useState('orcamentos');
  
  // MODAL STATES
  const [editingCompra, setEditingCompra] = useState(null);
  
  // STATE PARA EDIÇÃO DE PRODUTO NA PRODUÇÃO
  const [editingProdForProduction, setEditingProdForProduction] = useState(null);

  // DATA STATE (FROM FIREBASE)
  const [compras, loadingCompras] = useFirestoreCollection('compras');
  const [catalogoLoja, loadingLoja] = useFirestoreCollection('catalogo_loja');
  const [catalogoPers, loadingPers] = useFirestoreCollection('catalogo_pers');
  const [orcamentos, loadingOrcamentos] = useFirestoreCollection('orcamentos');

  const isLoading = loadingCompras || loadingLoja || loadingPers || loadingOrcamentos;

  // --- LOGIC: MATERIAIS & CUSTOS ---

  const materiaisDisponiveis = Array.from(new Set(compras.map(c => c.name))).map(name => {
    const historico = compras.filter(c => c.name === name)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return historico[0];
  }).sort((a, b) => a.name.localeCompare(b.name));

  const calcularCustoItem = (nomeMaterial, qtdUsada, unitUsada) => {
    const ultimaCompra = materiaisDisponiveis.find(m => m.name === nomeMaterial);
    if (!ultimaCompra) return 0;

    const fatorCompra = convertToFactor(ultimaCompra.unit);
    const qtdBaseCompra = ultimaCompra.quantity * fatorCompra;
    const precoPorBase = ultimaCompra.price / qtdBaseCompra;

    const fatorUso = convertToFactor(unitUsada);
    const qtdBaseUso = qtdUsada * fatorUso;

    if (getBaseUnitName(ultimaCompra.unit) !== getBaseUnitName(unitUsada)) return 0; 
    return precoPorBase * qtdBaseUso;
  };

  const calcularCustoReceitaAtual = (ingredientes) => {
    return ingredientes ? ingredientes.reduce((acc, item) => acc + calcularCustoItem(item.compraNome, item.quantityUsed, item.unitUsed), 0) : 0;
  };

  // --- ACTIONS (FIREBASE CRUD) ---

  const handleSaveCompra = async (newCompra) => {
    await addDoc(collection(db, 'compras'), newCompra);
  };

  const handleUpdateCompra = async (updated) => {
    const docRef = doc(db, 'compras', updated.id);
    await updateDoc(docRef, { ...updated });
    setEditingCompra(null);
  };

  const handleDeleteCompra = async (id) => {
    await deleteDoc(doc(db, 'compras', id));
  };

  const handleSaveProduto = async (newProd, destino) => {
    const collName = destino === 'loja' ? 'catalogo_loja' : 'catalogo_pers';
    await addDoc(collection(db, collName), newProd);
  };

  const handleUpdateProduto = async (updated) => {
    const collName = updated.origem === 'loja' ? 'catalogo_loja' : 'catalogo_pers';
    const docRef = doc(db, collName, updated.id);
    await updateDoc(docRef, { ...updated });
  };

  const handleDeleteProduto = async (id, origem) => {
    const collName = origem === 'loja' ? 'catalogo_loja' : 'catalogo_pers';
    await deleteDoc(doc(db, collName, id));
  };

  const handleAtualizarCustoProduto = async (produto, novoCusto) => {
    const novoPrecoVenda = novoCusto * (1 + (produto.margemLucro / 100));
    const produtoAtualizado = {
      ...produto,
      custoTotalSnapshot: novoCusto,
      precoVenda: novoPrecoVenda
    };
    await handleUpdateProduto(produtoAtualizado);
  };

  const handleSaveOrcamento = async (newOrcamento) => {
    await addDoc(collection(db, 'orcamentos'), newOrcamento);
  };

  const handleDeleteOrcamento = async (id) => {
    await deleteDoc(doc(db, 'orcamentos', id));
  };

  // --- SECTIONS ---

  const ComprasSection = () => {
    const [form, setForm] = useState({ name: '', price: '', quantity: '', unit: 'kg' });

    const onSave = () => {
      if (form.name && form.price && form.quantity) {
        handleSaveCompra({
          name: form.name.trim(),
          price: Number(form.price),
          quantity: Number(form.quantity),
          unit: form.unit,
          date: new Date().toISOString()
        });
        setForm({ name: '', price: '', quantity: '', unit: 'kg' });
      }
    };

    return (
      <div className="space-y-6 max-w-3xl mx-auto animate-in fade-in">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <ShoppingCart className="text-rose-500 w-5 h-5" /> Adicionar Compra
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end">
            <div className="col-span-2 md:col-span-4">
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Material</label>
              <input 
                placeholder="Ex: Cera de Coco..." 
                className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none transition"
                value={form.name}
                onChange={e => setForm({...form, name: e.target.value})}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Preço (R$)</label>
              <input type="number" className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl" value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Qtd</label>
              <input type="number" className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Un</label>
              <select className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl" value={form.unit} onChange={e => setForm({...form, unit: e.target.value})}>
                <option value="kg">Kg</option>
                <option value="g">g</option>
                <option value="l">L</option>
                <option value="ml">ml</option>
                <option value="un">Un</option>
                <option value="m">m</option>
                <option value="cm">cm</option>
              </select>
            </div>
            <div>
               <button onClick={onSave} className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold p-3 rounded-xl transition flex justify-center items-center h-[50px]">
                <Plus size={24} />
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
             <h3 className="font-bold text-gray-700 text-sm uppercase">Histórico Recente</h3>
             <span className="text-xs text-gray-400">{compras.length} itens</span>
          </div>
          <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
            {compras.slice().sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(c => (
              <div key={c.id} className="p-4 flex justify-between items-center hover:bg-gray-50 transition group">
                <div>
                  <p className="font-bold text-gray-800">{c.name}</p>
                  <p className="text-xs text-gray-400">{c.quantity} {c.unit} • {new Date(c.date).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded text-sm mr-2">{formatCurrency(c.price)}</span>
                  <button onClick={() => setEditingCompra(c)} className="text-gray-300 hover:text-blue-500 p-1"><Edit2 size={16} /></button>
                  <button onClick={() => handleDeleteCompra(c.id)} className="text-gray-300 hover:text-red-500 p-1"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const ProducaoSection = () => {
    const [prodName, setProdName] = useState('');
    const [ingredientes, setIngredientes] = useState([]);
    const [selMaterial, setSelMaterial] = useState('');
    const [selQtd, setSelQtd] = useState('');
    const [selUnit, setSelUnit] = useState('g');
    const [margemLucro, setMargemLucro] = useState(100);
    const [saveLoja, setSaveLoja] = useState(true);
    const [savePersonalizado, setSavePersonalizado] = useState(false);

    // Carrega dados se estiver editando
    useEffect(() => {
      if (editingProdForProduction) {
        setProdName(editingProdForProduction.name);
        setIngredientes(editingProdForProduction.ingredientes || []);
        setMargemLucro(editingProdForProduction.margemLucro);
        setSaveLoja(editingProdForProduction.origem === 'loja');
        setSavePersonalizado(editingProdForProduction.origem === 'personalizado');
      } else {
        // Limpa formulario se não estiver editando
        setProdName('');
        setIngredientes([]);
        setMargemLucro(100);
        setSaveLoja(true);
        setSavePersonalizado(false);
      }
    }, [editingProdForProduction]);

    const custoTotal = ingredientes.length > 0 ? ingredientes.reduce((acc, item) => acc + calcularCustoItem(item.compraNome, item.quantityUsed, item.unitUsed), 0) : 0;
    const precoVenda = custoTotal * (1 + (margemLucro / 100));

    const addIngrediente = () => {
      if (selMaterial && selQtd) {
        setIngredientes([...ingredientes, { compraNome: selMaterial, quantityUsed: Number(selQtd), unitUsed: selUnit }]);
        setSelMaterial('');
        setSelQtd('');
      }
    };

    const cancelEditing = () => {
      setEditingProdForProduction(null);
    };

    const onSalvarProduto = async () => {
      if (!prodName || ingredientes.length === 0) return;
      if (!saveLoja && !savePersonalizado) {
        alert("Selecione um destino!");
        return;
      }

      const baseProd = {
        name: prodName,
        ingredientes,
        custoTotalSnapshot: custoTotal,
        margemLucro,
        precoVenda,
        dataCriacao: new Date().toISOString()
      };

      if (editingProdForProduction && editingProdForProduction.id) {
        // MODO EDIÇÃO: Atualiza ou Move
        const originalOrigin = editingProdForProduction.origem;
        const id = editingProdForProduction.id;

        // Se a origem original for mantida, atualiza
        if (originalOrigin === 'loja' && saveLoja) {
          await handleUpdateProduto({ ...baseProd, id, origem: 'loja' });
        } else if (originalOrigin === 'loja' && !saveLoja) {
          await handleDeleteProduto(id, 'loja');
        }

        if (originalOrigin === 'personalizado' && savePersonalizado) {
          await handleUpdateProduto({ ...baseProd, id, origem: 'personalizado' });
        } else if (originalOrigin === 'personalizado' && !savePersonalizado) {
          await handleDeleteProduto(id, 'personalizado');
        }

        // Se uma nova origem foi selecionada (onde não existia), cria novo
        if (originalOrigin !== 'loja' && saveLoja) {
          await handleSaveProduto({ ...baseProd, origem: 'loja' }, 'loja');
        }
        if (originalOrigin !== 'personalizado' && savePersonalizado) {
          await handleSaveProduto({ ...baseProd, origem: 'personalizado' }, 'personalizado');
        }
      } else {
        // MODO CRIAÇÃO (Novo ou Duplicado)
        if (saveLoja) await handleSaveProduto({ ...baseProd, origem: 'loja' }, 'loja');
        if (savePersonalizado) await handleSaveProduto({ ...baseProd, origem: 'personalizado' }, 'personalizado');
      }

      setEditingProdForProduction(null);
      setProdName('');
      setIngredientes([]);
      setActiveTab('catalogo');
    };

    return (
      <div className="max-w-5xl mx-auto grid lg:grid-cols-12 gap-6 animate-in fade-in">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
             <div className="mb-6 flex justify-between items-center">
                <div className="w-full">
                  <label className="text-xs font-bold text-gray-400 uppercase ml-1 mb-1 block">Nome do Produto</label>
                  <input className="w-full text-xl font-medium border-b-2 border-gray-100 focus:border-rose-500 outline-none py-2" placeholder="Ex: Vela Lavanda" value={prodName} onChange={e => setProdName(e.target.value)} />
                </div>
             </div>

             <div className="p-4 bg-rose-50 rounded-xl border border-rose-100 mb-6">
               <div className="flex flex-col md:flex-row gap-3 items-end">
                 <div className="flex-1 w-full">
                   <label className="text-[10px] font-bold text-rose-400 uppercase mb-1 block">Ingrediente</label>
                   <select className="w-full p-2.5 rounded-lg border border-rose-200 bg-white text-sm" value={selMaterial} onChange={e => {
                       setSelMaterial(e.target.value);
                       const mat = materiaisDisponiveis.find(m => m.name === e.target.value);
                       if (mat) {
                         if (mat.unit === 'kg') setSelUnit('g');
                         else if (mat.unit === 'l') setSelUnit('ml');
                         else setSelUnit(mat.unit);
                       }
                     }}
                   >
                     <option value="">Selecione...</option>
                     {materiaisDisponiveis.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
                   </select>
                 </div>
                 <div className="w-24">
                   <label className="text-[10px] font-bold text-rose-400 uppercase mb-1 block">Qtd</label>
                   <input type="number" className="w-full p-2.5 rounded-lg border border-rose-200 text-sm" placeholder="0" value={selQtd} onChange={e => setSelQtd(e.target.value)} />
                 </div>
                 <div className="w-24">
                    <label className="text-[10px] font-bold text-rose-400 uppercase mb-1 block">Un</label>
                   <select className="w-full p-2.5 rounded-lg border border-rose-200 bg-white text-sm" value={selUnit} onChange={e => setSelUnit(e.target.value)}>
                     <option value="g">g</option>
                     <option value="kg">Kg</option>
                     <option value="ml">ml</option>
                     <option value="l">L</option>
                     <option value="un">Un</option>
                     <option value="m">m</option>
                     <option value="cm">cm</option>
                   </select>
                 </div>
                 <button onClick={addIngrediente} className="bg-rose-600 text-white p-2.5 rounded-lg hover:bg-rose-700 transition shadow-sm"><Plus size={20} /></button>
               </div>
             </div>

             <div className="space-y-1">
               {ingredientes.map((ing, idx) => (
                 <div key={idx} className="flex justify-between items-center p-2 hover:bg-gray-50 rounded-lg group">
                   <div><span className="font-medium text-gray-700 text-sm">{ing.compraNome}</span><span className="text-xs text-gray-400 ml-2">{ing.quantityUsed}{ing.unitUsed}</span></div>
                   <div className="flex items-center gap-3"><span className="text-gray-600 font-mono text-sm">{formatCurrency(calcularCustoItem(ing.compraNome, ing.quantityUsed, ing.unitUsed))}</span><button onClick={() => setIngredientes(ingredientes.filter((_, i) => i !== idx))} className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100"><Trash2 size={14} /></button></div>
                 </div>
               ))}
             </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-full flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-gray-800 flex items-center gap-2"><DollarSign className="text-green-600 w-5 h-5" /> Precificação</h3>
                {editingProdForProduction && (
                  <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded">
                    {editingProdForProduction.id ? 'Editando' : 'Duplicando'}
                  </span>
                )}
              </div>
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2"><label className="text-xs font-bold text-gray-400 uppercase">Margem de Lucro</label><span className="text-rose-600 font-bold bg-rose-50 px-2 py-1 rounded text-sm">{margemLucro}%</span></div>
                <input 
                  type="range" min="0" max="500" step="5" 
                  value={margemLucro} 
                  onChange={e => setMargemLucro(Number(e.target.value))} 
                  className="w-full accent-rose-600 h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer" 
                />
              </div>
              <div className="bg-gray-800 text-white rounded-xl p-5 space-y-3 shadow-lg mb-6">
                 <div className="flex justify-between items-center text-sm text-gray-400"><span>Custo Base</span><span>{formatCurrency(custoTotal)}</span></div>
                 <div className="flex justify-between items-center border-t border-gray-700 pt-3"><span className="text-green-400 font-bold uppercase text-xs tracking-wider">Preço Venda</span><span className="text-3xl font-bold text-green-400">{formatCurrency(precoVenda)}</span></div>
                 {custoTotal === 0 && <p className="text-xs text-yellow-500 mt-2 text-center">Adicione ingredientes para calcular o preço.</p>}
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
              <label className="text-xs font-bold text-gray-500 uppercase block mb-3">Salvar Onde?</label>
              <div className="space-y-2">
                <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${saveLoja ? 'bg-white border-rose-300 shadow-sm' : 'border-transparent hover:bg-gray-100'}`}><input type="checkbox" className="hidden" checked={saveLoja} onChange={e => setSaveLoja(e.target.checked)} /><div className={`w-5 h-5 rounded border flex items-center justify-center ${saveLoja ? 'bg-rose-500 border-rose-500' : 'border-gray-300'}`}>{saveLoja && <Check size={14} className="text-white" />}</div><span className="text-sm font-medium text-gray-700">Catálogo Loja</span></label>
                <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${savePersonalizado ? 'bg-white border-purple-300 shadow-sm' : 'border-transparent hover:bg-gray-100'}`}><input type="checkbox" className="hidden" checked={savePersonalizado} onChange={e => setSavePersonalizado(e.target.checked)} /><div className={`w-5 h-5 rounded border flex items-center justify-center ${savePersonalizado ? 'bg-purple-500 border-purple-500' : 'border-gray-300'}`}>{savePersonalizado && <Check size={14} className="text-white" />}</div><span className="text-sm font-medium text-gray-700">Catálogo Personalizado</span></label>
              </div>
              <div className="flex gap-2 mt-4">
                {editingProdForProduction && (
                  <button onClick={cancelEditing} className="w-1/3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-3.5 rounded-xl transition">
                    Cancelar
                  </button>
                )}
                <button onClick={onSalvarProduto} disabled={!prodName || ingredientes.length === 0} className={`flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition flex justify-center items-center gap-2`}>
                  <Save size={18} /> {editingProdForProduction && editingProdForProduction.id ? 'Salvar Alterações' : 'Salvar Produto'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const CatalogoSection = () => {
    const [subTab, setSubTab] = useState('loja');
    const lista = subTab === 'loja' ? catalogoLoja : catalogoPers;
    
    return (
      <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in">
        <div className="flex justify-center mb-8">
           <div className="bg-gray-100 p-1 rounded-xl flex gap-1">
             <button onClick={() => setSubTab('loja')} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition ${subTab === 'loja' ? 'bg-white text-rose-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}><Store size={16} /> Catálogo Loja</button>
             <button onClick={() => setSubTab('personalizado')} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition ${subTab === 'personalizado' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}><UserCheck size={16} /> Personalizados</button>
           </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
           {lista.slice().reverse().map(prod => {
             const custoAtualReal = prod.ingredientes ? prod.ingredientes.reduce((acc, item) => acc + calcularCustoItem(item.compraNome, item.quantityUsed, item.unitUsed), 0) : 0;
             const diferenca = custoAtualReal - prod.custoTotalSnapshot;
             const temMudancaSignificativa = Math.abs(diferenca) > 0.05;
             
             // Preço recalculado se houver mudança de custo (mantendo margem)
             const novoPrecoSugerido = custoAtualReal * (1 + (prod.margemLucro / 100));

             return (
               <div key={prod.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition flex flex-col justify-between">
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-2">
                       <h3 className="font-bold text-lg text-gray-800 leading-tight">{prod.name}</h3>
                       <div className="flex gap-1">
                         <button onClick={() => { setEditingProdForProduction({ ...prod, id: null, name: `${prod.name} (Cópia)` }); setActiveTab('producao'); }} className="p-1 hover:bg-gray-100 rounded text-amber-500" title="Duplicar"><Copy size={16} /></button>
                         <button onClick={() => { setEditingProdForProduction(prod); setActiveTab('producao'); }} className="p-1 hover:bg-gray-100 rounded text-blue-500" title="Editar Completo"><Edit2 size={16} /></button>
                         <button onClick={() => handleDeleteProduto(prod.id, prod.origem)} className="p-1 hover:bg-gray-100 rounded text-red-500"><Trash2 size={16} /></button>
                       </div>
                    </div>
                    
                    {temMudancaSignificativa && (
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 animate-pulse">
                        <div className="flex items-start gap-2">
                           <AlertTriangle className="text-amber-500 w-4 h-4 mt-0.5 shrink-0" />
                           <div className="w-full">
                             <p className="text-xs font-bold text-amber-700">Custo Alterado!</p>
                             <div className="flex justify-between items-center text-[10px] text-amber-800 mt-1 mb-2">
                                <div>
                                  <span className="block opacity-60">Atual:</span>
                                  <strong>{formatCurrency(prod.precoVenda)}</strong>
                                </div>
                                <ArrowRight size={10} className="text-amber-400" />
                                <div className="text-right">
                                  <span className="block opacity-60">Novo:</span>
                                  <strong>{formatCurrency(novoPrecoSugerido)}</strong>
                                </div>
                             </div>
                             <button onClick={() => handleAtualizarCustoProduto(prod, custoAtualReal)} className="w-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-3 py-1.5 rounded flex justify-center items-center gap-1 transition"><RefreshCw size={12} /> Atualizar Preço</button>
                           </div>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2 mb-4">
                       <span className={`text-xs px-2 py-0.5 rounded font-bold ${temMudancaSignificativa ? 'bg-gray-100 text-gray-500 line-through' : 'bg-green-100 text-green-700'}`}>{prod.margemLucro}% Lucro</span>
                    </div>
                    
                    <div className="bg-gray-50 p-3 rounded-xl flex justify-between items-end">
                      <div>
                        <p className="text-[10px] text-gray-400 uppercase font-bold mb-0.5">Preço Venda</p>
                        <p className="text-2xl font-bold text-green-600 leading-none">{formatCurrency(prod.precoVenda)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-gray-400 uppercase font-bold mb-0.5">Custo Atual</p>
                        <p className={`text-sm font-medium leading-none ${temMudancaSignificativa ? 'text-amber-600 font-bold' : 'text-gray-600'}`}>{formatCurrency(custoAtualReal)}</p>
                      </div>
                    </div>
                  </div>
               </div>
             );
           })}
        </div>
      </div>
    );
  };

  const OrcamentosSection = () => {
    const [mode, setMode] = useState('list');

    const [clienteNome, setClienteNome] = useState('');
    const [clienteContato, setClienteContato] = useState('');
    const [selProdId, setSelProdId] = useState('');
    const [qtdItens, setQtdItens] = useState(1);
    const [adicionais, setAdicionais] = useState([]);
    const [newAddNome, setNewAddNome] = useState('');
    const [newAddPreco, setNewAddPreco] = useState('');
    const [newAddQtd, setNewAddQtd] = useState('');
    const [newAddUnit, setNewAddUnit] = useState('un');
    const [newAddLink, setNewAddLink] = useState('');
    const [margemOrcamento, setMargemOrcamento] = useState(50); 

    const produtoBase = [...catalogoLoja, ...catalogoPers].find(p => p.id === selProdId);
    const custoBaseUnitario = produtoBase && produtoBase.ingredientes ? produtoBase.ingredientes.reduce((acc, item) => acc + calcularCustoItem(item.compraNome, item.quantityUsed, item.unitUsed), 0) : 0;
    
    const custoAdicionaisTotal = adicionais.reduce((acc, item) => acc + (item.precoUnitario * item.quantidade), 0);
    const custoAdicionaisPorUnidade = custoAdicionaisTotal / (qtdItens || 1);

    const custoTotalUnitario = custoBaseUnitario + custoAdicionaisPorUnidade;
    const precoVendaUnitario = custoTotalUnitario * (1 + (margemOrcamento / 100));
    const precoVendaTotal = precoVendaUnitario * qtdItens;

    const handleAddAdicional = () => {
      if (newAddNome && newAddPreco && newAddQtd) {
        setAdicionais([...adicionais, {
          id: Math.random().toString(), 
          nome: newAddNome,
          precoUnitario: Number(newAddPreco),
          quantidade: Number(newAddQtd),
          unidade: newAddUnit,
          link: newAddLink
        }]);
        setNewAddNome(''); setNewAddPreco(''); setNewAddQtd(''); setNewAddLink('');
      }
    };

    const onSalvarOrcamento = () => {
      if (!clienteNome || !produtoBase) return;

      const newOrcamento = {
        clienteNome,
        clienteContato,
        data: new Date().toISOString(),
        produtoBaseId: produtoBase.id,
        produtoNome: produtoBase.name,
        quantidadeItens: qtdItens,
        custoBaseUnitario,
        adicionais,
        custoTotalUnitario,
        custoTotalGeral: custoTotalUnitario * qtdItens,
        margemLucro: margemOrcamento,
        precoVendaUnitario,
        precoVendaTotal,
        status: 'rascunho'
      };

      handleSaveOrcamento(newOrcamento);
      setMode('list');
      setClienteNome(''); setClienteContato(''); setSelProdId(''); setAdicionais([]);
    };

    if (mode === 'create') {
      return (
        <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-right-8">
           <button onClick={() => setMode('list')} className="text-gray-500 hover:text-gray-800 flex items-center gap-1 mb-4"><ArrowRight className="rotate-180" size={18} /> Voltar para lista</button>
           
           <div className="grid lg:grid-cols-12 gap-6">
             <div className="lg:col-span-8 space-y-6">
               <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="font-bold text-gray-800 mb-4 border-b pb-2">1. Dados Básicos</h3>
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div><label className="text-xs font-bold text-gray-400 uppercase">Cliente</label><input className="w-full border p-2.5 rounded-lg" placeholder="Nome do Cliente" value={clienteNome} onChange={e => setClienteNome(e.target.value)} /></div>
                    <div><label className="text-xs font-bold text-gray-400 uppercase">Contato</label><input className="w-full border p-2.5 rounded-lg" placeholder="Telefone / Email" value={clienteContato} onChange={e => setClienteContato(e.target.value)} /></div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-gray-400 uppercase">Produto Base (Puxa Custo)</label>
                      <select className="w-full border p-2.5 rounded-lg" value={selProdId} onChange={e => setSelProdId(e.target.value)}>
                        <option value="">Selecione...</option>
                        <optgroup label="Loja">
                          {catalogoLoja.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </optgroup>
                        <optgroup label="Personalizados">
                          {catalogoPers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </optgroup>
                      </select>
                    </div>
                    <div><label className="text-xs font-bold text-gray-400 uppercase">Quantidade Itens</label><input type="number" className="w-full border p-2.5 rounded-lg" value={qtdItens} onChange={e => setQtdItens(Number(e.target.value))} /></div>
                  </div>
                  {produtoBase && (
                    <div className="mt-4 bg-gray-50 p-3 rounded-lg flex justify-between items-center">
                       <span className="text-sm text-gray-600">Custo de Produção Atual (Base):</span>
                       <span className="font-mono font-bold text-gray-800">{formatCurrency(custoBaseUnitario)} /un</span>
                    </div>
                  )}
               </div>

               <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="font-bold text-gray-800 mb-4 border-b pb-2">2. Personalização / Custos Extras</h3>
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-3 items-end bg-purple-50 p-3 rounded-xl mb-4">
                     <div className="md:col-span-2"><label className="text-[10px] uppercase font-bold text-purple-400">Item</label><input className="w-full p-2 text-sm border border-purple-200 rounded" placeholder="Ex: Fita Cetim" value={newAddNome} onChange={e => setNewAddNome(e.target.value)} /></div>
                     <div><label className="text-[10px] uppercase font-bold text-purple-400">Preço Un.</label><input type="number" className="w-full p-2 text-sm border border-purple-200 rounded" placeholder="0.00" value={newAddPreco} onChange={e => setNewAddPreco(e.target.value)} /></div>
                     <div><label className="text-[10px] uppercase font-bold text-purple-400">Qtd</label><input type="number" className="w-full p-2 text-sm border border-purple-200 rounded" placeholder="1" value={newAddQtd} onChange={e => setNewAddQtd(e.target.value)} /></div>
                     <div>
                       <label className="text-[10px] uppercase font-bold text-purple-400">Un</label>
                       <select className="w-full p-2 text-sm border border-purple-200 rounded" value={newAddUnit} onChange={e => setNewAddUnit(e.target.value)}>
                         <option value="un">un</option>
                         <option value="m">m</option>
                         <option value="cm">cm</option>
                         <option value="kg">kg</option>
                         <option value="g">g</option>
                         <option value="l">l</option>
                         <option value="ml">ml</option>
                       </select>
                     </div>
                     <div><button onClick={handleAddAdicional} className="w-full bg-purple-600 text-white p-2 rounded hover:bg-purple-700"><Plus size={18} className="mx-auto" /></button></div>
                     <div className="col-span-2 md:col-span-6"><input className="w-full p-2 text-xs border border-purple-200 rounded" placeholder="Link do fornecedor (Opcional)" value={newAddLink} onChange={e => setNewAddLink(e.target.value)} /></div>
                  </div>

                  <div className="space-y-2">
                    {adicionais.map(ad => (
                      <div key={ad.id} className="flex justify-between items-center p-2 border-b border-gray-100 last:border-0">
                         <div>
                           <p className="font-bold text-sm text-gray-700">{ad.nome} <span className="text-gray-400 font-normal">x{ad.quantidade}{ad.unidade || 'un'}</span></p>
                           {ad.link && <a href={ad.link} target="_blank" className="text-[10px] text-blue-500 hover:underline flex items-center gap-1"><LinkIcon size={10} /> Ver Link</a>}
                         </div>
                         <div className="flex items-center gap-3">
                           <span className="font-mono text-sm">{formatCurrency(ad.precoUnitario * ad.quantidade)}</span>
                           <button onClick={() => setAdicionais(adicionais.filter(a => a.id !== ad.id))} className="text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
                         </div>
                      </div>
                    ))}
                  </div>
               </div>
             </div>

             <div className="lg:col-span-4 space-y-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-full flex flex-col">
                   <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2"><DollarSign className="text-green-600" /> Fechamento</h3>
                   
                   <div className="mb-6">
                      <div className="flex justify-between mb-1"><span className="text-xs font-bold text-gray-400 uppercase">Custo Unit. Final</span><span className="font-mono text-gray-700">{formatCurrency(custoTotalUnitario)}</span></div>
                      <div className="flex justify-between mb-4"><span className="text-xs font-bold text-gray-400 uppercase">Custo Total Pedido</span><span className="font-mono text-gray-700">{formatCurrency(custoTotalUnitario * qtdItens)}</span></div>
                      
                      <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Margem do Orçamento: <span className="text-rose-600">{margemOrcamento}%</span></label>
                      <input 
                        type="range" min="0" max="300" step="5" 
                        value={margemOrcamento} 
                        onChange={e => setMargemOrcamento(Number(e.target.value))} 
                        className="w-full accent-rose-600 h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer" 
                      />
                   </div>

                   <div className="bg-gray-800 text-white p-5 rounded-xl mt-auto shadow-lg">
                      <div className="flex justify-between items-end mb-2">
                        <span className="text-sm text-gray-400">Preço Unitário</span>
                        <span className="text-xl font-bold">{formatCurrency(precoVendaUnitario)}</span>
                      </div>
                      <div className="border-t border-gray-600 pt-3 flex justify-between items-end">
                        <span className="text-green-400 font-bold uppercase text-sm">Total Pedido</span>
                        <span className="text-3xl font-bold text-green-400">{formatCurrency(precoVendaTotal)}</span>
                      </div>
                      {custoBaseUnitario === 0 && <p className="text-xs text-yellow-500 mt-2 text-center">Atenção: Custo base é R$ 0,00</p>}
                   </div>

                   <button onClick={onSalvarOrcamento} disabled={!produtoBase || !clienteNome} className="w-full mt-4 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-bold py-3.5 rounded-xl transition flex justify-center items-center gap-2">
                     <Save size={18} /> Salvar Orçamento
                   </button>
                </div>
             </div>
           </div>
        </div>
      );
    }

    return (
      <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><FileText className="text-rose-600" /> Orçamentos</h2>
          <button onClick={() => setMode('create')} className="bg-rose-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-rose-700 transition shadow-sm font-bold"><Plus size={18} /> Novo Orçamento</button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
           {orcamentos.length === 0 && <div className="col-span-full py-16 text-center text-gray-400">Nenhum orçamento criado.</div>}
           {orcamentos.slice().sort((a,b) => new Date(b.data).getTime() - new Date(a.data).getTime()).map(orc => (
             <div key={orc.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition">
                <div className="flex justify-between items-start mb-3">
                   <div>
                     <h3 className="font-bold text-gray-800 text-lg">{orc.clienteNome}</h3>
                     <p className="text-xs text-gray-400 flex items-center gap-1"><Phone size={10} /> {orc.clienteContato}</p>
                   </div>
                   <span className="bg-gray-100 text-gray-600 text-[10px] px-2 py-1 rounded uppercase font-bold">{new Date(orc.data).toLocaleDateString()}</span>
                </div>
                
                <div className="bg-gray-50 p-3 rounded-xl mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-1">{orc.produtoNome}</p>
                  <p className="text-xs text-gray-500">{orc.quantidadeItens} unidades • {orc.adicionais ? orc.adicionais.length : 0} adicionais</p>
                </div>

                <div className="flex justify-between items-end border-t border-gray-100 pt-3">
                   <div>
                     <p className="text-[10px] text-gray-400 uppercase font-bold">Valor Total</p>
                     <p className="text-xl font-bold text-green-600">{formatCurrency(orc.precoVendaTotal)}</p>
                   </div>
                   <div className="flex gap-2">
                     <button onClick={() => imprimirOrcamento(orc)} className="p-2 text-blue-500 hover:bg-blue-50 rounded transition" title="Baixar PDF"><Download size={18} /></button>
                     <button onClick={() => handleDeleteOrcamento(orc.id)} className="p-2 text-red-400 hover:bg-red-50 rounded transition" title="Excluir"><Trash2 size={18} /></button>
                   </div>
                </div>
             </div>
           ))}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-rose-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Carregando dados do Firebase...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 font-sans text-gray-900 flex flex-col">
      <EditCompraModal 
        editingCompra={editingCompra} 
        setEditingCompra={setEditingCompra} 
        onUpdate={handleUpdateCompra} 
      />
      
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center h-auto md:h-20 py-4 md:py-0 gap-4">
            <div className="flex items-center gap-2 text-rose-600">
              <div className="bg-rose-100 p-2 rounded-lg">
                <Factory className="w-6 h-6" />
              </div>
              <span className="font-bold text-xl tracking-tight">Fábrica Aromatoh</span>
            </div>
            <nav className="flex bg-gray-100 p-1.5 rounded-xl w-full md:w-auto overflow-x-auto">
              <button onClick={() => { setActiveTab('compras'); setEditingProdForProduction(null); }} className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition whitespace-nowrap ${activeTab === 'compras' ? 'bg-white text-rose-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}><ShoppingCart size={18} /> Compras</button>
              <button onClick={() => { setActiveTab('producao'); setEditingProdForProduction(null); }} className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition whitespace-nowrap ${activeTab === 'producao' ? 'bg-white text-rose-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}><FlaskConical size={18} /> Produção</button>
              <button onClick={() => { setActiveTab('catalogo'); setEditingProdForProduction(null); }} className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition whitespace-nowrap ${activeTab === 'catalogo' ? 'bg-white text-rose-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}><LayoutGrid size={18} /> Catálogos</button>
              <button onClick={() => { setActiveTab('orcamentos'); setEditingProdForProduction(null); }} className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition whitespace-nowrap ${activeTab === 'orcamentos' ? 'bg-white text-rose-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}><FileText size={18} /> Orçamentos</button>
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
         {activeTab === 'compras' && <ComprasSection />}
         {activeTab === 'producao' && <ProducaoSection />}
         {activeTab === 'catalogo' && <CatalogoSection />}
         {activeTab === 'orcamentos' && <OrcamentosSection />}
      </main>
    </div>
  );
}