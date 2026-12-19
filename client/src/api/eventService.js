import axiosInstance from "./axiosInstance";

export const getEvents = async (params = {}) => {
  const response = await axiosInstance.get("/events", { params });
  return response.data;
};

export const getEventById = async (id) => {
  const response = await axiosInstance.get(`/events/${id}`);
  return response.data;
};

export const createEvent = async (eventData) => {
  const response = await axiosInstance.post("/events", eventData);
  return response.data;
};

export const getMyEvents = async () => {
  const response = await axiosInstance.get("/events/mine");
  return response.data;
};

export const getEventAttendees = async (id) => {
  const response = await axiosInstance.get(`/events/${id}/attendees`);
  return response.data;
};