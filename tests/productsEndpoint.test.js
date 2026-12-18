import { expect } from "chai";
import request from "supertest";
import app from "../src/app.js";
import Product from "../src/models/product.model.js";

const prefix = "pagination_test_shipnow";

const products = [
  {
    name: `${prefix}_1`,
    price: 100,
    stock: 10,
  },
  {
    name: `${prefix}_2`,
    price: 200,
    stock: 20,
  },
  {
    name: `${prefix}_3`,
    price: 300,
    stock: 30,
  },
];

describe("Testing endpoints de Products", function () {
  this.timeout(10000);
  beforeEach(async () => {
    await Product.deleteMany({
      name: { $regex: `^${prefix}` },
    });

    await Product.create(products);
  });

  after(async () => {
    await Product.deleteMany({
      name: { $regex: `^${prefix}` },
    });
  });

  it("Obtener productos con paginación", async () => {
    const response = await request(app).get("/api/products?page=1&limit=2");

    expect(response.status).to.equal(200);
    expect(response.body.status).to.equal("success");
    expect(response.body.payload.products).to.be.an("array");
    expect(response.body.payload.products).to.have.lengthOf(2);
    expect(response.body.payload.page).to.equal(1);
    expect(response.body.payload.limit).to.equal(2);
    expect(response.body.payload.total).to.be.at.least(3);
    expect(response.body.payload.totalPages).to.equal(
      Math.ceil(response.body.payload.total / 2),
    );
  });

  it("Rechazar una página inválida", async () => {
    const response = await request(app).get("/api/products?page=0");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");
  });

  it("Rechazar un límite superior a 100", async () => {
    const response = await request(app).get("/api/products?limit=101");

    expect(response.status).to.equal(400);
    expect(response.body.status).to.equal("error");
    expect(response.body.code).to.equal("VALIDATION_ERROR");
  });
});
