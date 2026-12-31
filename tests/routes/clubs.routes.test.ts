import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import createApp from "../../src/app";
import type { ClubModel } from "../../src/models/club-model";

const mockQuery = vi.hoisted(() => vi.fn());

vi.mock("../../src/database/connection", () => ({
	default: {
		query: mockQuery,
	},
}));

const app = createApp();

const sampleClubs: ClubModel[] = [
	{ id: 1, name: "Real Madrid", country: "Spain" },
	{ id: 2, name: "Paris Saint-Germain", country: "France" },
];

describe("Clubs routes (/api/clubs)", () => {
	beforeEach(() => {
		mockQuery.mockReset();
	});

	describe("GET /api/clubs", () => {
		it("should return 200 and the list of clubs with CORS enabled", async () => {
			mockQuery.mockResolvedValueOnce({ rows: sampleClubs });

			const response = await request(app).get("/api/clubs");

			expect(response.status).toBe(200);
			expect(response.headers["access-control-allow-origin"]).toBe("*");
			expect(response.body).toEqual(sampleClubs);
			expect(mockQuery).toHaveBeenCalledTimes(1);
		});

		it("should return 200 and an empty array when there are no clubs", async () => {
			mockQuery.mockResolvedValueOnce({ rows: [] });

			const response = await request(app).get("/api/clubs");

			expect(response.status).toBe(200);
			expect(response.body).toEqual([]);
		});

		it("should return 500 when the database query fails", async () => {
			mockQuery.mockRejectedValueOnce(new Error("Database unavailable"));

			const response = await request(app).get("/api/clubs");

			expect(response.status).toBe(500);
		});
	});

	describe("Unsupported methods on /api/clubs", () => {
		it("should return 404 for POST /api/clubs", async () => {
			const response = await request(app)
				.post("/api/clubs")
				.send({ id: 99, name: "New Club", country: "Brazil" });

			expect(response.status).toBe(404);
			expect(mockQuery).not.toHaveBeenCalled();
		});
	});
});
