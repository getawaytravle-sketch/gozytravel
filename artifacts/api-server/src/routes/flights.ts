import { Router, type IRouter } from "express";
import {
  SearchFlightsQueryParams,
  GetFlightParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const MOCK_FLIGHTS = [
  {
    id: "fl-001",
    airline: "Emirates",
    airlineCode: "EK",
    airlineLogo: null,
    flightNumber: "EK 101",
    origin: "DXB",
    originCity: "Dubai",
    originAirport: "Dubai International Airport",
    destination: "LHR",
    destinationCity: "London",
    destinationAirport: "Heathrow Airport",
    departureTime: "2025-08-15T08:00:00Z",
    arrivalTime: "2025-08-15T12:30:00Z",
    duration: "7h 30m",
    durationMinutes: 450,
    stops: 0,
    stopCities: [],
    price: 549,
    currency: "USD",
    cabin: "economy",
    availableSeats: 42,
    baggage: "30kg",
    refundable: true,
    amenities: ["WiFi", "Meals", "Entertainment", "USB Charging"],
    travelpayoutsUrl: null,
  },
  {
    id: "fl-002",
    airline: "Qatar Airways",
    airlineCode: "QR",
    airlineLogo: null,
    flightNumber: "QR 217",
    origin: "DOH",
    originCity: "Doha",
    originAirport: "Hamad International Airport",
    destination: "JFK",
    destinationCity: "New York",
    destinationAirport: "John F. Kennedy International Airport",
    departureTime: "2025-08-15T14:00:00Z",
    arrivalTime: "2025-08-15T21:30:00Z",
    duration: "13h 30m",
    durationMinutes: 810,
    stops: 0,
    stopCities: [],
    price: 899,
    currency: "USD",
    cabin: "economy",
    availableSeats: 18,
    baggage: "30kg",
    refundable: true,
    amenities: ["WiFi", "Meals", "Entertainment", "Lie-flat Seats"],
    travelpayoutsUrl: null,
  },
  {
    id: "fl-003",
    airline: "Turkish Airlines",
    airlineCode: "TK",
    airlineLogo: null,
    flightNumber: "TK 782",
    origin: "IST",
    originCity: "Istanbul",
    originAirport: "Istanbul Airport",
    destination: "CDG",
    destinationCity: "Paris",
    destinationAirport: "Charles de Gaulle Airport",
    departureTime: "2025-08-16T06:30:00Z",
    arrivalTime: "2025-08-16T09:00:00Z",
    duration: "3h 30m",
    durationMinutes: 210,
    stops: 0,
    stopCities: [],
    price: 279,
    currency: "USD",
    cabin: "economy",
    availableSeats: 65,
    baggage: "20kg",
    refundable: false,
    amenities: ["Meals", "Entertainment"],
    travelpayoutsUrl: null,
  },
  {
    id: "fl-004",
    airline: "Etihad Airways",
    airlineCode: "EY",
    airlineLogo: null,
    flightNumber: "EY 455",
    origin: "AUH",
    originCity: "Abu Dhabi",
    originAirport: "Abu Dhabi International Airport",
    destination: "BKK",
    destinationCity: "Bangkok",
    destinationAirport: "Suvarnabhumi Airport",
    departureTime: "2025-08-17T23:30:00Z",
    arrivalTime: "2025-08-18T09:00:00Z",
    duration: "7h 30m",
    durationMinutes: 450,
    stops: 0,
    stopCities: [],
    price: 420,
    currency: "USD",
    cabin: "economy",
    availableSeats: 30,
    baggage: "23kg",
    refundable: true,
    amenities: ["WiFi", "Meals", "Entertainment"],
    travelpayoutsUrl: null,
  },
  {
    id: "fl-005",
    airline: "Lufthansa",
    airlineCode: "LH",
    airlineLogo: null,
    flightNumber: "LH 408",
    origin: "FRA",
    originCity: "Frankfurt",
    originAirport: "Frankfurt Airport",
    destination: "SIN",
    destinationCity: "Singapore",
    destinationAirport: "Changi Airport",
    departureTime: "2025-08-18T21:15:00Z",
    arrivalTime: "2025-08-19T15:50:00Z",
    duration: "12h 35m",
    durationMinutes: 755,
    stops: 1,
    stopCities: ["Dubai"],
    price: 720,
    currency: "USD",
    cabin: "economy",
    availableSeats: 8,
    baggage: "23kg",
    refundable: true,
    amenities: ["WiFi", "Meals", "Entertainment", "USB Charging"],
    travelpayoutsUrl: null,
  },
  {
    id: "fl-006",
    airline: "Singapore Airlines",
    airlineCode: "SQ",
    airlineLogo: null,
    flightNumber: "SQ 321",
    origin: "SIN",
    originCity: "Singapore",
    originAirport: "Changi Airport",
    destination: "NRT",
    destinationCity: "Tokyo",
    destinationAirport: "Narita International Airport",
    departureTime: "2025-08-19T08:00:00Z",
    arrivalTime: "2025-08-19T15:30:00Z",
    duration: "7h 30m",
    durationMinutes: 450,
    stops: 0,
    stopCities: [],
    price: 610,
    currency: "USD",
    cabin: "economy",
    availableSeats: 22,
    baggage: "30kg",
    refundable: true,
    amenities: ["WiFi", "Meals", "Entertainment", "Lie-flat Seats", "USB Charging"],
    travelpayoutsUrl: null,
  },
  {
    id: "fl-007",
    airline: "Air France",
    airlineCode: "AF",
    airlineLogo: null,
    flightNumber: "AF 096",
    origin: "CDG",
    originCity: "Paris",
    originAirport: "Charles de Gaulle Airport",
    destination: "GRU",
    destinationCity: "São Paulo",
    destinationAirport: "Guarulhos International Airport",
    departureTime: "2025-08-20T13:45:00Z",
    arrivalTime: "2025-08-20T23:30:00Z",
    duration: "11h 45m",
    durationMinutes: 705,
    stops: 0,
    stopCities: [],
    price: 830,
    currency: "USD",
    cabin: "economy",
    availableSeats: 14,
    baggage: "23kg",
    refundable: false,
    amenities: ["Meals", "Entertainment", "USB Charging"],
    travelpayoutsUrl: null,
  },
  {
    id: "fl-008",
    airline: "British Airways",
    airlineCode: "BA",
    airlineLogo: null,
    flightNumber: "BA 009",
    origin: "LHR",
    originCity: "London",
    originAirport: "Heathrow Airport",
    destination: "SYD",
    destinationCity: "Sydney",
    destinationAirport: "Kingsford Smith Airport",
    departureTime: "2025-08-21T21:00:00Z",
    arrivalTime: "2025-08-22T19:00:00Z",
    duration: "22h 00m",
    durationMinutes: 1320,
    stops: 1,
    stopCities: ["Singapore"],
    price: 1150,
    currency: "USD",
    cabin: "economy",
    availableSeats: 5,
    baggage: "23kg",
    refundable: true,
    amenities: ["WiFi", "Meals", "Entertainment"],
    travelpayoutsUrl: null,
  },
];

router.get("/flights/search", async (req, res): Promise<void> => {
  const parsed = SearchFlightsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { maxPrice, airline, stops } = parsed.data;
  let results = [...MOCK_FLIGHTS];

  if (maxPrice != null) {
    results = results.filter((f) => f.price <= maxPrice);
  }
  if (airline) {
    results = results.filter((f) =>
      f.airline.toLowerCase().includes(airline.toLowerCase())
    );
  }
  if (stops != null) {
    results = results.filter((f) => f.stops === stops);
  }

  res.json(results);
});

router.get("/flights/:id", async (req, res): Promise<void> => {
  const params = GetFlightParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const flight = MOCK_FLIGHTS.find((f) => f.id === params.data.id);
  if (!flight) {
    res.status(404).json({ error: "Flight not found" });
    return;
  }

  res.json(flight);
});

export default router;
