// src/services/authService.ts
import api from './api';

// Função para autenticar o usuário
export const authenticateUser = async (email: string, password: string) => {
  try {
    const response = await api.post('/auth/login', {
      email,
      password,
    });
    return response.data;
  } catch (error) {
    console.error('Erro durante a autenticação', error);
    throw new Error('Falha na autenticação.');
  }
};
