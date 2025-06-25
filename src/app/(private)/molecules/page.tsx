/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/ban-ts-comment */
"use client"
import React, { useState, useEffect } from 'react';
import {
    Search, Plus, Trash2, Upload, Filter, ChevronLeft, ChevronRight,
    Atom, Calendar, FileText, Target, Zap, AlertCircle, CheckCircle,
    X, Eye, Download, Loader, RefreshCw, Info
} from 'lucide-react';
import { useCreateMacromoleculeMacromoleculesPost, useDeleteMacromoleculeMacromoleculesMacromoleculeIdDelete, useGetMacromoleculesMacromoleculesGet } from '@/api/generate/macromolecules/macromolecules';

const MacromoleculesManager = () => {
    // Estados para parâmetros da query
    const [queryParams, setQueryParams] = useState({
        page: 1,
        perPage: 10,
        nome: "",
        rec: "",
        type: "",
        redocking: undefined as boolean | undefined,
    });

    // Estados para filtros do formulário (separados da query)
    const [filterForm, setFilterForm] = useState({
        nome: '',
        rec: '',
        type: '',
        redocking: '',
    });

    // Hook da API com parâmetros dinâmicos
    const { data: apiResponse, isLoading, refetch } = useGetMacromoleculesMacromoleculesGet({
        page: queryParams.page,
        perPage: queryParams.perPage,
        nome: queryParams.nome || undefined,
        rec: queryParams.rec || undefined,
        // @ts-expect-error
        type: queryParams.type || undefined,
        redocking: queryParams.redocking,
    });

    const { mutateAsync: createMacromolecule, isPending: createLoading } = useCreateMacromoleculeMacromoleculesPost();
    const { mutateAsync: deleteMacromolecule, isPending: deleteLoading } = useDeleteMacromoleculeMacromoleculesMacromoleculeIdDelete();

    // Estados principais
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    
    // Novo estado para o dialog de detalhes
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedMacromolecule, setSelectedMacromolecule] = useState<any>(null);

    // Estados de paginação (extraídos da resposta da API)
    const macromolecules = apiResponse?.data || [];
    const pagination = apiResponse?.meta || {
        total: 0,
        lastPage: 1,
        currentPage: 1,
        perPage: 10
    };

    // Estados do formulário
    const [formData, setFormData] = useState({
        nome: '',
        type: 'falciparum',
        redocking: false,
        file: null,
        ligante_original: '',
        rmsd_redocking: '',
        energia_original: ''
    });

    const [formErrors, setFormErrors] = useState({});
    const [successMessage, setSuccessMessage] = useState('');

    // Função para abrir o modal de detalhes
    const handleShowDetails = (macromolecule: any) => {
        setSelectedMacromolecule(macromolecule);
        setShowDetailsModal(true);
    };

    // Função para fechar o modal de detalhes
    const closeDetailsModal = () => {
        setShowDetailsModal(false);
        setSelectedMacromolecule(null);
    };

    // Função para mudar página
    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= pagination.lastPage) {
            setQueryParams(prev => ({
                ...prev,
                page: newPage
            }));
        }
    };

    // Função para aplicar filtros
    const applyFilters = () => {
        const newParams = {
            ...queryParams,
            page: 1, // Reset para primeira página ao filtrar
            nome: filterForm.nome,
            rec: filterForm.rec,
            type: filterForm.type,
            redocking: filterForm.redocking ?
                (filterForm.redocking === 'true' ? true : filterForm.redocking === 'false' ? false : undefined)
                : undefined,
        };

        setQueryParams(newParams);
        setShowFilters(false);
    };

    // Função para limpar filtros
    const clearFilters = () => {
        const clearedForm = {
            nome: '',
            rec: '',
            type: '',
            redocking: '',
        };

        setFilterForm(clearedForm);
        setQueryParams(prev => ({
            ...prev,
            page: 1,
            nome: "",
            rec: "",
            type: "",
            redocking: undefined,
        }));
    };

    // Função para mudar itens por página
    const handlePerPageChange = (newPerPage: number) => {
        setQueryParams(prev => ({
            ...prev,
            page: 1, // Reset para primeira página
            perPage: newPerPage
        }));
    };

    const handleCreate = async () => {
        setFormErrors({});

        // Validações
        const errors = {};
        // @ts-expect-error
        if (!formData.nome) errors.nome = 'Nome é obrigatório';
        // @ts-expect-error
        if (!formData.file) errors.file = 'Arquivo ZIP é obrigatório';
        if (formData.redocking && !formData.ligante_original) {
            // @ts-expect-error
            errors.ligante_original = 'Ligante original é obrigatório para redocking';
        }

        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        try {


            // @ts-expect-error
            await createMacromolecule({ data: formData });

            // Reset form e reload
            setFormData({
                nome: '',
                type: 'falciparum',
                redocking: false,
                file: null,
                ligante_original: '',
                rmsd_redocking: '',
                energia_original: ''
            });
            setShowCreateModal(false);
            refetch(); // Recarrega a lista

        } catch (error) {
            console.log(error);

            setFormErrors({ submit: 'Erro ao criar macromolécula' });
        }
    };

    // Deletar macromolécula
    const handleDelete = async (id: string, nome: string) => {
        if (window.confirm(`Tem certeza que deseja deletar a macromolécula "${nome}"?`)) {
            setDeletingId(id);
            try {
                await deleteMacromolecule({ macromoleculeId: id });
                setSuccessMessage('Macromolécula deletada com sucesso!');
                refetch();
                setTimeout(() => setSuccessMessage(''), 3000);
            } catch (error) {
                alert('Erro ao deletar macromolécula');
            } finally {
                setDeletingId(null);
            }
        }
    };

    // Formatação
    const formatDate = (dateString: string | number | Date) => {
        return new Date(dateString).toLocaleString('pt-BR');
    };

    // Reset modal
    const resetModal = () => {
        setShowCreateModal(false);
        setFormErrors({});
        setFormData({
            nome: '',
            type: 'falciparum',
            redocking: false,
            file: null,
            ligante_original: '',
            rmsd_redocking: '',
            energia_original: ''
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 pt-12 via-blue-50 to-indigo-100">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-2xl">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-4xl font-bold text-white flex items-center space-x-4">
                                <div className="p-3 bg-white bg-opacity-20 rounded-xl backdrop-blur-sm">
                                    <Atom className="w-8 h-8 text-white" />
                                </div>
                                <span>Macromoléculas</span>
                            </h1>
                            <p className="text-white/80 mt-2">Gerencie suas macromoléculas e configurações de docking</p>
                        </div>
                        <div className="flex items-center space-x-3">
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className="flex items-center space-x-2 px-6 py-3 bg-white bg-opacity-20 text-white rounded-xl hover:bg-opacity-30 transition-all duration-200 font-semibold backdrop-blur-sm"
                            >
                                <Filter className="w-5 h-5" />
                                <span>Filtros</span>
                            </button>
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="flex items-center space-x-2 px-6 py-3 bg-white text-indigo-600 rounded-xl hover:bg-gray-50 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                            >
                                <Plus className="w-5 h-5" />
                                <span>Nova Macromolécula</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Mensagem de Sucesso */}
                {successMessage && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center space-x-2">
                            <CheckCircle className="w-5 h-5 text-green-500" />
                            <p className="text-green-700 font-medium">{successMessage}</p>
                        </div>
                    </div>
                )}

                {/* Painel de Filtros */}
                {showFilters && (
                    <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6 mb-8">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Filtros de Busca</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <div className="block text-sm font-medium text-gray-700 mb-2">Nome</div>
                                <input
                                    type="text"
                                    value={filterForm.nome}
                                    onChange={(e) => setFilterForm(prev => ({ ...prev, nome: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    placeholder="Digite o nome..."
                                />
                            </div>
                            <div>
                                <div className="block text-sm font-medium text-gray-700 mb-2">Receptor</div>
                                <input
                                    type="text"
                                    value={filterForm.rec}
                                    onChange={(e) => setFilterForm(prev => ({ ...prev, rec: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    placeholder="Digite o receptor..."
                                />
                            </div>
                            <div>
                                <div className="block text-sm font-medium text-gray-700 mb-2">Tipo</div>
                                <select
                                    value={filterForm.type}
                                    onChange={(e) => setFilterForm(prev => ({ ...prev, type: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                >
                                    <option value="">Todos</option>
                                    <option value="falciparum">Falciparum</option>
                                    <option value="vivax">Vivax</option>
                                    <option value="malariae">Malariae</option>
                                </select>
                            </div>
                            <div>
                                <div className="block text-sm font-medium text-gray-700 mb-2">Redocking</div>
                                <select
                                    value={filterForm.redocking}
                                    onChange={(e) => setFilterForm(prev => ({ ...prev, redocking: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                >
                                    <option value="">Todos</option>
                                    <option value="true">Sim</option>
                                    <option value="false">Não</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex items-center justify-end space-x-3 mt-6">
                            <button
                                onClick={clearFilters}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Limpar
                            </button>
                            <button
                                onClick={applyFilters}
                                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                            >
                                Aplicar Filtros
                            </button>
                        </div>
                    </div>
                )}

                {/* Lista de Macromoléculas */}
                <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Macromoléculas ({pagination.total})
                        </h2>
                        <div className="flex items-center space-x-4">
                            {/* Seletor de itens por página */}
                            <div className="flex items-center space-x-2">
                                <span className="text-sm text-gray-600">Itens por página:</span>
                                <select
                                    value={queryParams.perPage}
                                    onChange={(e) => handlePerPageChange(Number(e.target.value))}
                                    className="px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                >
                                    <option value={5}>5</option>
                                    <option value={10}>10</option>
                                    <option value={20}>20</option>
                                    <option value={50}>50</option>
                                </select>
                            </div>

                            <button
                                onClick={() => refetch()}
                                className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
                                disabled={isLoading}
                            >
                                <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
                            </button>
                        </div>
                    </div>

                    {isLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader className="w-8 h-8 animate-spin text-indigo-600" />
                            <span className="ml-3 text-gray-600">Carregando macromoléculas...</span>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-hidden">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b-2 border-gray-200">
                                            <th className="text-left py-4 px-6 font-bold text-gray-700 uppercase tracking-wide">Nome</th>
                                            <th className="text-left py-4 px-6 font-bold text-gray-700 uppercase tracking-wide">Receptor</th>
                                            <th className="text-left py-4 px-6 font-bold text-gray-700 uppercase tracking-wide">Tipo</th>
                                            <th className="text-left py-4 px-6 font-bold text-gray-700 uppercase tracking-wide">Redocking</th>
                                            <th className="text-left py-4 px-6 font-bold text-gray-700 uppercase tracking-wide">Ligante Original</th>
                                            <th className="text-left py-4 px-6 font-bold text-gray-700 uppercase tracking-wide">Energia</th>
                                            <th className="text-left py-4 px-6 font-bold text-gray-700 uppercase tracking-wide">Criado em</th>
                                            <th className="text-left py-4 px-6 font-bold text-gray-700 uppercase tracking-wide">Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {macromolecules.map((macro) => (
                                            <tr 
                                                key={macro.id} 
                                                className="border-b border-gray-100 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200 cursor-pointer"
                                                onClick={() => handleShowDetails(macro)}
                                            >
                                                <td className="py-4 px-6 font-medium text-gray-900">{macro.nome}</td>
                                                <td className="py-4 px-6">
                                                    <span className="px-3 py-1 bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 rounded-full text-sm font-medium">
                                                        {macro.rec}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${macro.type === 'falciparum' ? 'bg-red-100 text-red-800' :
                                                        macro.type === 'vivax' ? 'bg-green-100 text-green-800' :
                                                            'bg-purple-100 text-purple-800'
                                                        }`}>
                                                        {macro.type}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-6">
                                                    {macro.redocking ? (
                                                        <CheckCircle className="w-5 h-5 text-green-500" />
                                                    ) : (
                                                        <X className="w-5 h-5 text-gray-400" />
                                                    )}
                                                </td>
                                                <td className="py-4 px-6 text-gray-600">
                                                    {macro.ligante_original || '-'}
                                                </td>
                                                <td className="py-4 px-6 text-gray-600">
                                                    {macro.energia_original || '-'}
                                                </td>
                                                <td className="py-4 px-6 text-sm text-gray-600">
                                                    {formatDate(macro.created_at)}
                                                </td>
                                                <td className="py-4 px-6">
                                                    <div className="flex items-center space-x-2">
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleShowDetails(macro);
                                                            }}
                                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                            title="Ver detalhes"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDelete(macro.id, macro.nome);
                                                            }}
                                                            disabled={deletingId === macro.id}
                                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                                                            title="Deletar"
                                                        >
                                                            {deletingId === macro.id ? (
                                                                <Loader className="w-4 h-4 animate-spin" />
                                                            ) : (
                                                                <Trash2 className="w-4 h-4" />
                                                            )}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Paginação */}
                            {pagination.lastPage > 1 && (
                                <div className="flex items-center justify-between mt-6">
                                    <div className="text-sm text-gray-600">
                                        Mostrando {((pagination.currentPage - 1) * pagination.perPage) + 1} a {Math.min(pagination.currentPage * pagination.perPage, pagination.total)} de {pagination.total} resultados
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <button
                                            onClick={() => handlePageChange(pagination.currentPage - 1)}
                                            disabled={pagination.currentPage === 1}
                                            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        >
                                            <ChevronLeft className="w-4 h-4" />
                                        </button>

                                        {/* Números das páginas */}
                                        <div className="flex items-center space-x-1">
                                            {Array.from({ length: Math.min(5, pagination.lastPage) }, (_, i) => {
                                                let pageNum;
                                                if (pagination.lastPage <= 5) {
                                                    pageNum = i + 1;
                                                } else {
                                                    const start = Math.max(1, pagination.currentPage - 2);
                                                    const end = Math.min(pagination.lastPage, start + 4);
                                                    pageNum = start + i;
                                                    if (pageNum > end) return null;
                                                }

                                                return (
                                                    <button
                                                        key={pageNum}
                                                        onClick={() => handlePageChange(pageNum)}
                                                        className={`px-3 py-1 rounded-lg font-medium transition-colors ${pageNum === pagination.currentPage
                                                                ? 'bg-indigo-600 text-white'
                                                                : 'text-gray-700 hover:bg-gray-100'
                                                            }`}
                                                    >
                                                        {pageNum}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        <button
                                            onClick={() => handlePageChange(pagination.currentPage + 1)}
                                            disabled={pagination.currentPage === pagination.lastPage}
                                            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        >
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Modal de Detalhes */}
            {showDetailsModal && selectedMacromolecule && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <h3 className="text-2xl font-bold text-gray-900 flex items-center space-x-3">
                                    <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg">
                                        <Info className="w-6 h-6 text-white" />
                                    </div>
                                    <span>Detalhes da Macromolécula</span>
                                </h3>
                                <button
                                    onClick={closeDetailsModal}
                                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                        </div>

                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Informações Básicas */}
                                <div className="space-y-4">
                                    <h4 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                                        Informações Básicas
                                    </h4>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-600">Nome</label>
                                        <p className="text-gray-900 font-medium">{selectedMacromolecule.nome}</p>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-600">Receptor</label>
                                        <span className="inline-block px-3 py-1 bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 rounded-full text-sm font-medium">
                                            {selectedMacromolecule.rec}
                                        </span>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-600">Tipo</label>
                                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                                            selectedMacromolecule.type === 'falciparum' ? 'bg-red-100 text-red-800' :
                                            selectedMacromolecule.type === 'vivax' ? 'bg-green-100 text-green-800' :
                                            'bg-purple-100 text-purple-800'
                                        }`}>
                                            {selectedMacromolecule.type}
                                        </span>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-600">Redocking</label>
                                        <div className="flex items-center space-x-2">
                                            {selectedMacromolecule.redocking ? (
                                                <>
                                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                                    <span className="text-green-700 font-medium">Habilitado</span>
                                                </>
                                            ) : (
                                                <>
                                                    <X className="w-5 h-5 text-gray-400" />
                                                    <span className="text-gray-600">Desabilitado</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Configurações de Grid */}
                                <div className="space-y-4">
                                    <h4 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                                        Configurações de Grid
                                    </h4>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-600">Grid Size</label>
                                        <p className="text-gray-900 font-mono bg-gray-50 px-3 py-1 rounded">
                                            {selectedMacromolecule.gridsize || 'Não informado'}
                                        </p>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-600">Grid Center</label>
                                        <p className="text-gray-900 font-mono bg-gray-50 px-3 py-1 rounded">
                                            {selectedMacromolecule.gridcenter || 'Não informado'}
                                        </p>
                                    </div>
                                </div>

                                {/* Informações de Redocking */}
                                {selectedMacromolecule.redocking && (
                                    <div className="md:col-span-2 space-y-4">
                                        <h4 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                                            Informações de Redocking
                                        </h4>
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-600">Ligante Original</label>
                                                <p className="text-gray-900 font-medium">
                                                    {selectedMacromolecule.ligante_original || 'Não informado'}
                                                </p>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-600">RMSD Redocking</label>
                                                <p className="text-gray-900 font-medium">
                                                    {selectedMacromolecule.rmsd_redocking || 'Não informado'}
                                                </p>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-600">Energia Original</label>
                                                <p className="text-gray-900 font-medium">
                                                    {selectedMacromolecule.energia_original || 'Não informado'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Informações de Sistema */}
                                <div className="md:col-span-2 space-y-4">
                                    <h4 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                                        Informações do Sistema
                                    </h4>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-600">ID</label>
                                            <p className="text-gray-900 font-mono text-sm bg-gray-50 px-3 py-1 rounded">
                                                {selectedMacromolecule.id}
                                            </p>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-600">Criado em</label>
                                            <p className="text-gray-900 font-medium">
                                                {formatDate(selectedMacromolecule.created_at)}
                                            </p>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-600">Atualizado em</label>
                                            <p className="text-gray-900 font-medium">
                                                {formatDate(selectedMacromolecule.updated_at)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
                                <button
                                    onClick={closeDetailsModal}
                                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                                >
                                    Fechar
                                </button>
                                <button
                                    onClick={() => {
                                        closeDetailsModal();
                                        handleDelete(selectedMacromolecule.id, selectedMacromolecule.nome);
                                    }}
                                    className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center space-x-2"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    <span>Deletar</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Criação */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <h3 className="text-2xl font-bold text-gray-900 flex items-center space-x-3">
                                    <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg">
                                        <Plus className="w-6 h-6 text-white" />
                                    </div>
                                    <span>Nova Macromolécula</span>
                                </h3>
                                <button
                                    onClick={resetModal}
                                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                        </div>

                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Nome */}
                                <div className="md:col-span-2">
                                    <div className="block text-sm font-medium text-gray-700 mb-2">
                                        Nome da Macromolécula *
                                    </div>
                                    <input
                                        type="text"
                                        value={formData.nome}
                                        onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        placeholder="Digite o nome da macromolécula"
                                    />
                                    {/* @ts-expect-error */}
                                    {formErrors.nome && (
                                        // @ts-expect-error
                                        <p className="text-red-600 text-sm mt-1">{formErrors.nome}</p>
                                    )}
                                </div>

                                {/* Tipo */}
                                <div>
                                    <div className="block text-sm font-medium text-gray-700 mb-2">
                                        Tipo *
                                    </div>
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    >
                                        <option value="falciparum">Falciparum</option>
                                        <option value="vivax">Vivax</option>
                                        <option value="malariae">Malariae</option>
                                    </select>
                                </div>

                                {/* Redocking */}
                                <div>
                                    <div className="block text-sm font-medium text-gray-700 mb-2">
                                        Redocking
                                    </div>
                                    <div className="flex items-center space-x-3 py-3">
                                        <input
                                            type="checkbox"
                                            id="redocking"
                                            checked={formData.redocking}
                                            onChange={(e) => setFormData(prev => ({ ...prev, redocking: e.target.checked }))}
                                            className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                        />
                                        <div className="text-sm text-gray-700">
                                            Habilitar redocking
                                        </div>
                                    </div>
                                </div>

                                {/* Arquivo ZIP */}
                                <div className="md:col-span-2">
                                    <div className="block text-sm font-medium text-gray-700 mb-2">
                                        Arquivo ZIP *
                                    </div>
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-400 transition-colors">
                                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                        <input
                                            type="file"
                                            accept=".zip"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                // @ts-expect-error
                                                setFormData(prev => ({ ...prev, file: file || null }));

                                            }}
                                            className="hidden"
                                            id="fileInput"
                                        />
                                        <div
                                            className="cursor-pointer"
                                            onClick={() => document.getElementById('fileInput')?.click()}
                                        >
                                            <span className="text-indigo-600 font-medium">Clique para selecionar</span>
                                            <span className="text-gray-500"> ou arraste o arquivo ZIP aqui</span>
                                        </div>
                                        {formData.file && (
                                            <div className="mt-2">
                                                <p className="text-sm text-gray-600">
                                                    {/* @ts-expect-error */}
                                                    Arquivo selecionado: {formData.file.name}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {/* @ts-expect-error */}
                                                    Tamanho: {(formData.file.size / 1024 / 1024).toFixed(2)} MB
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                    {/* @ts-expect-error */}
                                    {formErrors.file && (
                                        // @ts-expect-error
                                        <p className="text-red-600 text-sm mt-1">{formErrors.file}</p>
                                    )}
                                </div>

                                {/* Campos condicionais para redocking */}
                                {formData.redocking && (
                                    <>
                                        <div>
                                            <div className="block text-sm font-medium text-gray-700 mb-2">
                                                Ligante Original *
                                            </div>
                                            <input
                                                type="text"
                                                value={formData.ligante_original}
                                                onChange={(e) => setFormData(prev => ({ ...prev, ligante_original: e.target.value }))}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                placeholder="Nome do ligante original"
                                            />
                                            {/* @ts-expect-error */}
                                            {formErrors.ligante_original && (
                                                // @ts-expect-error
                                                <p className="text-red-600 text-sm mt-1">{formErrors.ligante_original}</p>
                                            )}
                                        </div>

                                        <div>
                                            <div className="block text-sm font-medium text-gray-700 mb-2">
                                                RMSD Redocking
                                            </div>
                                            <input
                                                type="text"
                                                value={formData.rmsd_redocking}
                                                onChange={(e) => setFormData(prev => ({ ...prev, rmsd_redocking: e.target.value }))}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                placeholder="Ex: 2.5"
                                            />
                                        </div>

                                        <div className="md:col-span-2">
                                            <div className="block text-sm font-medium text-gray-700 mb-2">
                                                Energia Original
                                            </div>
                                            <input
                                                type="text"
                                                value={formData.energia_original}
                                                onChange={(e) => setFormData(prev => ({ ...prev, energia_original: e.target.value }))}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                                placeholder="Ex: -8.2"
                                            />
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* @ts-expect-error */}
                            {formErrors.submit && (
                                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                                    <div className="flex items-center space-x-2">
                                        <AlertCircle className="w-5 h-5 text-red-500" />
                                        {/* @ts-expect-error */}
                                        <p className="text-red-700">{formErrors.submit}</p>
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center justify-end space-x-4 mt-8">
                                <button
                                    onClick={resetModal}
                                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleCreate}
                                    disabled={createLoading}
                                    className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                                >
                                    {createLoading && <Loader className="w-4 h-4 animate-spin" />}
                                    <span>{createLoading ? 'Criando...' : 'Criar Macromolécula'}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MacromoleculesManager;