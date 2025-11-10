import { sampleProvinceData } from "./data.js";

class Producer {
  constructor(aProvince, data) {
    this._province = aProvince;
    this._cost = data.cost;
    this._name = data.name;
    this._production = data.production || 0;
  }

  get name() { return this._name; }
  get cost() { return this._cost; }
  get production() { return this._production; }

  set production(amountStr) {
    const newProduction = parseInt(amountStr);
    const oldProduction = this._production;
    if (Number.isNaN(newProduction)) return;
    this._province.totalProduction += newProduction - oldProduction;
    this._production = newProduction;
  }
}

class Province {
  constructor(doc) {
    this._name = doc.name;
    this._producers = [];
    this._totalProduction = 0;
    this._demand = doc.demand;
    this._price = doc.price;
    doc.producers.forEach(d => this.addProducer(new Producer(this, d)));
  }

  addProducer(p) {
    this._producers.push(p);
    this._totalProduction += p.production;
  }

  get name() { return this._name; }
  get producers() { return this._producers.slice(); }

  get totalProduction() { return this._totalProduction; }
  set totalProduction(v) { this._totalProduction = v; }

  get demand() { return this._demand; }
  set demand(v) { this._demand = parseInt(v) || 0; }

  get price() { return this._price; }
  set price(v) { this._price = parseInt(v) || 0; }

  get shortfall() { return this._demand - this.totalProduction; }

  get satisfiedDemand() { return Math.min(this._demand, this.totalProduction); }

  get demandValue() { return this.satisfiedDemand * this.price; }

  get demandCost() {
    let remainingDemand = this._demand;
    let result = 0;
    this._producers
      .sort((a, b) => a.cost - b.cost)
      .forEach(p => {
        const contribution = Math.min(remainingDemand, p.production);
        remainingDemand -= contribution;
        result += contribution * p.cost;
      });
    return result;
  }

  get profit() {
    return this.demandValue - this.demandCost;
  }
}

const province = new Province(sampleProvinceData);

// === UI Rendering ===
const container = document.getElementById("province");

function render() {
  container.innerHTML = `
    <h2>Province: <strong>${province.name}</strong></h2>
    <div class="inputs">
      <label>Demand: <input type="number" id="demand" value="${province.demand}"></label>
      <label>Price: <input type="number" id="price" value="${province.price}"></label>
    </div>

    <h3>Producers:</h3>
    <table>
      <tr><th>Name</th><th>Cost</th><th>Production</th><th>Full Revenue</th></tr>
      ${province.producers.map((p, i) => `
        <tr>
          <td>${p.name}</td>
          <td><input type="number" id="cost-${i}" value="${p.cost}" disabled></td>
          <td><input type="number" id="production-${i}" value="${p.production}"></td>
          <td>${p.production * province.price}</td>
        </tr>
      `).join("")}
    </table>

    <div class="results">
      <p>Shortfall: <strong>${province.shortfall}</strong></p>
      <p>Profit: <strong>${province.profit}</strong></p>
    </div>
  `;

  attachEvents();
}

function attachEvents() {
  // Province inputs
  document.getElementById("demand").addEventListener("input", (e) => {
    province.demand = e.target.value;
    render();
  });

  document.getElementById("price").addEventListener("input", (e) => {
    province.price = e.target.value;
    render();
  });

  // Producer inputs
  province.producers.forEach((p, i) => {
    document.getElementById(`production-${i}`).addEventListener("input", (e) => {
      p.production = e.target.value;
      render();
    });
  });
}

render();
