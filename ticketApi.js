import axios from 'axios'
const ticketApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: { 'Content-Type': 'application/json', 'x-staff-key': import.meta.env.VITE_STAFF_API_KEY || '' },
})
export const getTickets = async () => (await ticketApi.get('/tickets')).data
export const getTicket = async (id) => (await ticketApi.get(`/tickets/${id}`)).data
export const createTicket = async (data) => (await ticketApi.post('/tickets', data)).data
export const updateTicket = async (id, data) => (await ticketApi.patch(`/tickets/${id}`, data)).data
export const closeTicket = async (id) => (await ticketApi.patch(`/tickets/${id}/close`)).data
export const getStaff = async () => (await ticketApi.get('/staff')).data
export const createStaff = async (data) => (await ticketApi.post('/staff', data)).data
export const setStaffActive = async (id, isActive) => (await ticketApi.patch(`/staff/${id}/active`, { isActive })).data
export const assignTicket = async (id, staffId) => (await ticketApi.patch(`/tickets/${id}/assign`, { staffId })).data
export const addTicketComment = async (id, data) => (await ticketApi.post(`/tickets/${id}/comments`, data)).data
export default ticketApi
