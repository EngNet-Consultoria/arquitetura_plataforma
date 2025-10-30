export type SoftwareStatus = 'em_desenvolvimento' | 'concluido' | 'cancelado'

// Interface que define a estrutura de um software
export interface Software {
  id: number;
  nome: string;
  versao: string;
  valor: number;
  dataInicio: string;
  dataPrevisaoTermino?: string;
  status: SoftwareStatus;
  criadoEm: string;
  atualizadoEm: string;
}

// Interface para criar um novo software
export interface CreateSoftwareDto {
  nome: string;
  versao: string;
  valor: number;
  dataInicio?: string;
  dataPrevisaoTermino?: string;
  status?: SoftwareStatus;
}

// Interface para atualizar um software existente
export interface UpdateSoftwareDto {
  nome?: string;
  versao?: string;
  valor?: number;
  dataInicio?: string;
  dataPrevisaoTermino?: string;
  status?: SoftwareStatus;
}

const API_BASE_URL = 'http://localhost:3001'; // Porta do backend

// Objeto com todas as funções para gerenciar softwares
export const softwareApi = {
  // Buscar todos os softwares
  async findAll(): Promise<Software[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/softwares`)
      if (!response.ok) {
        throw new Error(`Erro ao buscar softwares: ${response.status} ${response.statusText}`)
      }
      const data = await response.json()
      // Garante que sempre retornamos um array
      return Array.isArray(data) ? data : []
    } catch (error) {
      console.error("Erro na API findAll:", error)
      throw error
    }
  },

  // Buscar software por ID
  async findById(id: number): Promise<Software> {
    const response = await fetch(`${API_BASE_URL}/softwares/${id}`)
    if (!response.ok) {
      throw new Error(`Erro ao buscar software: ${response.status}`)
    }
    return await response.json()
  },

  // Criar novo software
  async create(software: CreateSoftwareDto): Promise<Software> {
    const response = await fetch(`${API_BASE_URL}/softwares`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(software),
    })
    if (!response.ok) {
      throw new Error(`Erro ao criar software: ${response.status}`)
    }
    return await response.json()
  },

  // Atualizar software existente
  async update(id: number, software: UpdateSoftwareDto): Promise<Software> {
    const response = await fetch(`${API_BASE_URL}/softwares/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(software),
    })
    if (!response.ok) {
      throw new Error(`Erro ao atualizar software: ${response.status}`)
    }
    return await response.json()
  },

  // Atualizar apenas o status de um software
  async updateStatus(id: number, status: SoftwareStatus): Promise<Software> {
    const response = await fetch(`${API_BASE_URL}/softwares/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    })
    if (!response.ok) {
      throw new Error(`Erro ao atualizar status: ${response.status}`)
    }
    return await response.json()
  },

  // Deletar software
  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/softwares/${id}`, {
      method: 'DELETE',
    })
    if (!response.ok) {
      throw new Error(`Erro ao deletar software: ${response.status}`)
    }
  },

  // Buscar softwares por status (em desenvolvimento, atrasado, no prazo)
  async findByStatus(): Promise<Record<SoftwareStatus, Software[]>> {
    const response = await fetch(`${API_BASE_URL}/softwares/stats/status`)
    if (!response.ok) {
      throw new Error(`Erro ao buscar softwares por status: ${response.status}`)
    }
    return await response.json()
  },

  // Obter estatísticas por status
  async getStatsByStatus(): Promise<{ status: SoftwareStatus; total: number }[]> {
    const response = await fetch(`${API_BASE_URL}/softwares/stats/contadores`)
    if (!response.ok) {
      throw new Error(`Erro ao buscar estatísticas: ${response.status}`)
    }
    return await response.json()
  }
}