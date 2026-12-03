// ===== Observable notebook: paste each block into its own JavaScript cell, in order =====

// ---- Cell 1: setup ----
import vegaEmbed from "npm:vega-embed";
async function draw(spec) {
  const box = document.createElement("div");
  await vegaEmbed(box, spec);
  return box;
}

// ---- Cell 2: load data (attach air_quality.csv first) ----
const raw = await FileAttachment("air_quality.csv").csv({typed: true});
const rows = raw.map(d => ({
  date: d.date instanceof Date ? d.date.toISOString().slice(0, 10) : d.date,
  station: d.station,
  pm25: d.pm25,                       // null when missing
  temperature_c: d.temperature_c,
  wind_speed_kmh: d.wind_speed_kmh
}));

// ---- Cell 3: station dropdown ----
const station = view(Inputs.select(
  ["Industrial Zone", "City Center", "Green Park"],
  {label: "Station", value: "Industrial Zone"}
));

// ---- Cell 4: alert-limit slider ----
const limit = view(Inputs.range([30, 150], {label: "Alert limit", step: 1, value: 75}));

// ---- Cell 5: derived data (reruns when either control changes) ----
const stationRows = rows.filter(d => d.station === station);
const validRows = stationRows.filter(d => d.pm25 != null);
const daysAbove = validRows.filter(d => d.pm25 > limit);
const missingRows = stationRows.filter(d => d.pm25 == null);

// ---- Cell 6: line chart ----
const lineSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "title": `${station}: daily PM2.5 vs alert limit ${limit}`,
  "width": 700,
  "data": {"values": validRows},
  "layer": [
    {
      "mark": {"type": "line", "point": true, "color": "steelblue"},
      "encoding": {
        "x": {"field": "date", "type": "temporal", "title": "Date"},
        "y": {"field": "pm25", "type": "quantitative", "title": "PM2.5",
              "scale": {"domain": [0, 150]}},
        "tooltip": [
          {"field": "date", "type": "temporal"},
          {"field": "pm25", "type": "quantitative", "title": "PM2.5"}
        ]
      }
    },
    {
      "mark": {"type": "rule", "color": "red", "strokeDash": [6, 4], "size": 2},
      "encoding": {"y": {"datum": limit}}
    }
  ]
};
display(await draw(lineSpec));

// ---- Cell 7: number of days above the limit ----
display(html`<div style="font-size:1.2em"><b>${daysAbove.length}</b> of ${validRows.length} valid days at <b>${station}</b> were above ${limit} µg/m³ (${(100 * daysAbove.length / validRows.length).toFixed(0)}%).</div>`);

// ---- Cell 8: table of days above the limit ----
display(Inputs.table(daysAbove, {
  columns: ["date", "pm25", "temperature_c", "wind_speed_kmh"],
  sort: "pm25", reverse: true
}));

// ---- Cell 9: missing readings for the selected station ----
display(html`<b>Missing PM2.5 readings at ${station}: ${missingRows.length}</b>`);
display(Inputs.table(missingRows, {
  columns: ["date", "station", "pm25", "temperature_c", "wind_speed_kmh"]
}));

// ---- Cell 10 (Markdown cell): Task 7 -> see task7_recommendation.md ----
