import React, { useState, useEffect, useCallback } from 'react';
import { 
  Lightbulb, 
  PenTool, 
  ClipboardCheck, 
  ArrowRight, 
  Plus, 
  ThumbsUp, 
  CheckCircle2, 
  Layout,
  Rocket,
  Search,
  X,
  Trash2
} from 'lucide-react';
import { Tldraw } from 'tldraw';
import 'tldraw/tldraw.css';

/**
 * INNO-FLOW v1.4 - Système de Gestion d'Innovation Complet
 * Persistance BDD | Idéation | Prototypage | Stage-Gate
 */

const App = () => {
  const [activeTab, setActiveTab] = useState('ideation');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // État pour la création d'un nouveau projet
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
  });

  // 1. CHARGEMENT INITIAL (Lecture de la BDD)
  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:5000/api/projects');
      if (!res.ok) throw new Error('Erreur réseau');
      const data = await res.json();
      setProjects(data);
      setLoading(false);
    } catch (err) {
      console.error("Erreur de connexion à la base de données:", err);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // 2. CRÉATION (Ajout en BDD)
  const handleCreateProject = async (e) => {
    e.preventDefault();
    const projectData = {
      id: Date.now(),
      title: newProject.title,
      description: newProject.description,
      phase: 'ideation',
      gate: 1,
      votes: 0,
      tasks: [
        { id: 1, text: "Analyse de faisabilité", done: false },
        { id: 2, text: "Étude de marché", done: false }
      ]
    };

    try {
      await fetch('http://localhost:5000/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectData)
      });
      setIsModalOpen(false);
      setNewProject({ title: '', description: '' });
      fetchProjects(); // Rafraîchir la liste
    } catch (err) {
      console.error("Erreur lors de la création:", err);
    }
  };

  // 3. MISE À JOUR (Progression Stage-Gate en BDD)
  const advanceGate = async (id) => {
    const project = projects.find(p => p.id === id);
    if (!project || project.gate >= 5) return;

    const nextGate = project.gate + 1;
    let nextPhase = project.phase;
    
    // Logique de transition de phase automatique
    if (nextGate === 2) nextPhase = 'prototyping';
    if (nextGate === 4) nextPhase = 'implementation';

    try {
      await fetch(`http://localhost:5000/api/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gate: nextGate, phase: nextPhase })
      });
      fetchProjects();
    } catch (err) {
      console.error("Erreur lors de la mise à jour:", err);
    }
  };

  // 4. SUPPRESSION (Nettoyage BDD)
  const deleteProject = async (id) => {
    if (window.confirm("Supprimer définitivement ce projet de la base de données ?")) {
      try {
        await fetch(`http://localhost:5000/api/projects/${id}`, { method: 'DELETE' });
        fetchProjects();
      } catch (err) {
        console.error("Erreur lors de la suppression:", err);
      }
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-slate-900 text-white">
        <Rocket className="animate-bounce mb-4 text-blue-400" size={48} />
        <h1 className="text-xl font-black tracking-widest uppercase">Synchronisation Base de Données...</h1>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-[#f8fafc] font-sans overflow-hidden text-slate-900">
      
      {/* SIDEBAR */}
      <aside className="w-72 bg-[#0f172a] text-white p-6 flex flex-col shadow-2xl z-40">
        <div className="flex items-center gap-3 mb-12 px-2">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Rocket className="text-white" size={22} />
          </div>
          <span className="text-2xl font-black tracking-tighter italic">INNO<span className="text-blue-400">FLOW</span></span>
        </div>
        
        <nav className="flex-1 space-y-2">
          <NavButton active={activeTab === 'ideation'} onClick={() => setActiveTab('ideation')} icon={<Lightbulb size={20}/>} label="Idéation" />
          <NavButton active={activeTab === 'prototyping'} onClick={() => setActiveTab('prototyping')} icon={<PenTool size={20}/>} label="Prototype Lab" />
          <NavButton active={activeTab === 'implementation'} onClick={() => setActiveTab('implementation')} icon={<ClipboardCheck size={20}/>} label="Gouvernance Gate" />
        </nav>

        <div className="mt-auto p-4 bg-slate-800/40 rounded-2xl border border-slate-700/50">
          <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Statut Serveur</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs font-bold text-slate-200 tracking-wide">Connecté au stockage</span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        <header className="h-20 border-b border-slate-200 px-8 flex justify-between items-center bg-white z-30 shadow-sm">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-black text-slate-800 capitalize tracking-tight">{activeTab}</h2>
            <div className="h-6 w-[1px] bg-slate-200"></div>
            <div className="flex items-center bg-slate-100 rounded-full px-3 py-1 gap-2">
              <Search size={14} className="text-slate-400" />
              <input type="text" placeholder="Recherche BDD..." className="bg-transparent text-xs outline-none w-40 font-medium" />
            </div>
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all active:scale-95"
          >
            <Plus size={18} /> Nouveau Projet
          </button>
        </header>

        {/* MODAL DE CRÉATION */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-8 animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-black text-slate-800 tracking-tight">Nouvelle Idée</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={24}/></button>
              </div>
              <form onSubmit={handleCreateProject} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Titre du projet</label>
                  <input required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 outline-none focus:border-blue-500 transition-all font-bold"
                    value={newProject.title} onChange={(e) => setNewProject({...newProject, title: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Description</label>
                  <textarea required rows="3" className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 outline-none focus:border-blue-500 transition-all text-sm font-medium"
                    value={newProject.description} onChange={(e) => setNewProject({...newProject, description: e.target.value})} />
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all active:scale-95">
                  Enregistrer en BDD
                </button>
              </form>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-8 bg-[#f8fafc]">
          
          {/* VUE IDEATION */}
          {activeTab === 'ideation' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {projects.filter(p => p.phase === 'ideation').map(p => (
                <div key={p.id} className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-2xl transition-all group relative">
                  <button onClick={() => deleteProject(p.id)} className="absolute top-6 right-6 text-slate-200 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                    <Trash2 size={18} />
                  </button>
                  <div className="flex justify-between items-start mb-6">
                    <span className="bg-blue-50 text-blue-600 text-[10px] font-black px-3 py-1 rounded-lg uppercase tracking-wider border border-blue-100">Hype Ideas</span>
                    <div className="flex items-center gap-1 text-slate-400 font-bold text-xs"><ThumbsUp size={14} /> {p.votes}</div>
                  </div>
                  <h3 className="text-xl font-black text-slate-800 mb-3 leading-tight">{p.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed mb-10 line-clamp-3">{p.description}</p>
                  <div className="pt-6 border-t border-slate-50 flex justify-between items-center">
                    <div className="flex -space-x-3">
                       {[1,2,3].map(i => <div key={i} className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white" />)}
                    </div>
                    <button className="text-blue-600 text-xs font-black uppercase tracking-tighter flex items-center gap-1">Détails <ArrowRight size={14} /></button>
                  </div>
                </div>
              ))}
              {projects.filter(p => p.phase === 'ideation').length === 0 && (
                <div className="col-span-full py-20 text-center border-4 border-dashed border-slate-200 rounded-[3rem] text-slate-300 font-bold italic">Aucune idée stockée en base de données...</div>
              )}
            </div>
          )}

          {/* VUE PROTOTYPAGE */}
          {activeTab === 'prototyping' && (
            <div className="h-full flex flex-col gap-8 animate-in slide-in-from-right-4 duration-500">
              {projects.filter(p => p.phase === 'prototyping').map(p => (
                <div key={p.id} className="h-[650px] flex flex-col bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-2xl">
                  <div className="px-8 py-5 bg-slate-900 text-white flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-amber-400 rounded-full shadow-[0_0_10px_#fbbf24]"></div>
                      <h3 className="font-black text-sm uppercase tracking-widest">{p.title} — Whiteboard Lab</h3>
                    </div>
                    <div className="flex gap-4">
                      <span className="text-[10px] font-bold text-slate-500 self-center uppercase">ID #{p.id.toString().slice(-4)}</span>
                      <button className="bg-blue-600 text-[10px] font-black px-4 py-2 rounded-lg">SAVE CANVAS</button>
                    </div>
                  </div>
                  <div className="flex-1 relative">
                    <Tldraw persistenceKey={`board-v1-${p.id}`} inferDarkMode={false} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* VUE IMPLEMENTATION (STAGE-GATE) */}
          {activeTab === 'implementation' && (
            <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
              <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                 <h3 className="font-black text-slate-800 text-lg tracking-tight uppercase">Gouvernance Stratégique</h3>
                 <span className="bg-slate-900 text-white text-[10px] px-3 py-1 rounded-full font-black uppercase">Live Data</span>
              </div>
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/20">
                    <th className="p-8">Projet</th>
                    <th className="p-8 text-center">Progression Gate</th>
                    <th className="p-8 text-right">Validation Hub</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {projects.map(p => (
                    <tr key={p.id} className="hover:bg-blue-50/10 transition-colors">
                      <td className="p-8">
                        <div className="font-black text-slate-800 text-lg leading-none mb-1">{p.title}</div>
                        <span className={`text-[10px] font-black uppercase tracking-tighter ${p.phase === 'implementation' ? 'text-purple-600' : 'text-slate-400'}`}>
                          Phase: {p.phase}
                        </span>
                      </td>
                      <td className="p-8 text-center">
                        <div className="flex justify-center gap-1.5 mb-2">
                          {[1,2,3,4,5].map(g => (
                            <div key={g} className={`h-2.5 w-12 rounded-full transition-all duration-700 ${p.gate >= g ? 'bg-blue-600 shadow-lg shadow-blue-200' : 'bg-slate-100'}`} />
                          ))}
                        </div>
                        <span className="text-[10px] font-black text-slate-300 uppercase">Porte {p.gate} validée</span>
                      </td>
                      <td className="p-8 text-right">
                        <div className="flex justify-end gap-3">
                          <button onClick={() => deleteProject(p.id)} className="p-3 text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={18}/></button>
                          <button onClick={() => advanceGate(p.id)} disabled={p.gate >= 5}
                            className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all
                              ${p.gate === 5 ? 'bg-green-500 text-white' : 'bg-[#0f172a] text-white hover:bg-blue-600 shadow-lg active:scale-95'}`}>
                            {p.gate === 5 ? 'Produit Lancé' : `Valider Porte ${p.gate}`}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

// Composant Helper Boutons de Navigation
const NavButton = ({ active, icon, label, onClick }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group
      ${active ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/40 translate-x-1' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'}`}>
    <span className={`${active ? 'text-white' : 'text-slate-500 group-hover:text-blue-400'} transition-colors`}>{icon}</span>
    <span className="font-bold text-[13px] tracking-wide">{label}</span>
  </button>
);

export default App;