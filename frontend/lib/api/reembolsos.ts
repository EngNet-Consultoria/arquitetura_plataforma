// API para comunicação com o backend
const API_BASE_URL = 'http://localhost:3001';

export interface CriarReembolsoDto {
  membro: string;
  tipo?: 'membro' | 'cliente';
  dataDespesa: string;
  categoria: string;
  valor: number;
  descricao: string;
  justificativa?: string;
  anexos?: string[];
}

export interface Reembolso {
  id: number;
  membro: string;
  tipo?: 'membro' | 'cliente';
  dataDespesa: string;
  categoria: string;
  valor: number;
  descricao: string;
  justificativa?: string;
  status: "pendente" | "aprovado" | "rejeitado" | "em_analise";
  anexos?: string[];
  criadoEm: string;
  atualizadoEm: string;
}

function normalizeValor(v: unknown): number {
  if (typeof v === 'number') return isFinite(v) ? v : 0
  if (typeof v === 'string') {
    const n = parseFloat(v.replace(/,/g, '.'))
    return isNaN(n) ? 0 : n
  }
  return 0
}

function normalizeReembolso(r: any): Reembolso {
  return {
    id: typeof r?.id === 'string' ? parseInt(r.id, 10) : r?.id ?? 0,
    membro: r?.membro ?? r?.funcionario ?? '', // fallback para dados antigos se existirem
    tipo: r?.tipo ?? r?.tipoPessoa ?? 'membro',
    dataDespesa: r?.dataDespesa ?? '',
    categoria: r?.categoria ?? '',
    valor: normalizeValor(r?.valor),
    descricao: r?.descricao ?? '',
    justificativa: r?.justificativa,
    status: r?.status ?? 'pendente',
    anexos: r?.anexos,
    criadoEm: r?.criadoEm ?? r?.createdAt ?? '',
    atualizadoEm: r?.atualizadoEm ?? r?.updatedAt ?? '',
  }
}

class ReembolsoAPI {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async listarReembolsos(): Promise<Reembolso[]> {
    const data = await this.request<any[]>('/reembolsos');
    return Array.isArray(data) ? data.map(normalizeReembolso) : []
  }

  async buscarReembolso(id: number): Promise<Reembolso> {
    const r = await this.request<any>(`/reembolsos/${id}`);
    return normalizeReembolso(r)
  }

  async criarReembolso(data: CriarReembolsoDto): Promise<Reembolso> {
    const r = await this.request<any>('/reembolsos', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return normalizeReembolso(r)
  }

  async aprovarReembolso(id: number): Promise<Reembolso> {
    const r = await this.request<any>(`/reembolsos/${id}/aprovar`, {
      method: 'PUT',
    });
    return normalizeReembolso(r)
  }

  async rejeitarReembolso(id: number): Promise<Reembolso> {
    const r = await this.request<any>(`/reembolsos/${id}/rejeitar`, {
      method: 'PUT',
    });
    return normalizeReembolso(r)
  }

  async atualizarStatus(id: number, status: 'aprovado' | 'rejeitado'): Promise<Reembolso> {
    const r = await this.request<any>(`/reembolsos/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
    return normalizeReembolso(r)
  }
}

export const reembolsoAPI = new ReembolsoAPI();