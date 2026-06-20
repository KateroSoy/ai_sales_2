"use client";

import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

const PALETTE = ["#3B82F6", "#10B981", "#F59E0B", "#8B5CF6", "#EF4444", "#06B6D4", "#6366F1"];
const FONT = "Outfit, sans-serif";

export function DonutChart({ labels, series }: { labels: string[]; series: number[] }) {
  const options: ApexOptions = {
    chart: { fontFamily: FONT, type: "donut" },
    labels,
    colors: PALETTE,
    legend: { position: "bottom", fontSize: "12px", markers: { size: 6 } },
    dataLabels: { enabled: false },
    plotOptions: { pie: { donut: { size: "68%" } } },
    stroke: { width: 2, colors: ["#fff"] },
    tooltip: { y: { formatter: (v) => `${v} lead` } },
  };
  return <ReactApexChart options={options} series={series} type="donut" height={280} />;
}

export function HBarChart({
  categories,
  series,
  color = "#3B82F6",
}: {
  categories: string[];
  series: number[];
  color?: string;
}) {
  const options: ApexOptions = {
    chart: { fontFamily: FONT, type: "bar", toolbar: { show: false } },
    colors: [color],
    plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: "60%" } },
    dataLabels: { enabled: false },
    xaxis: { categories, labels: { style: { fontSize: "11px", colors: "#94a3b8" } } },
    yaxis: { labels: { style: { fontSize: "12px", colors: "#475569" } } },
    grid: { borderColor: "#f1f5f9" },
    tooltip: { y: { formatter: (v) => `${v}` } },
  };
  return <ReactApexChart options={options} series={[{ name: "Jumlah", data: series }]} type="bar" height={300} />;
}

export function ColumnChart({
  categories,
  series,
}: {
  categories: string[];
  series: { name: string; data: number[] }[];
}) {
  const options: ApexOptions = {
    chart: { fontFamily: FONT, type: "bar", toolbar: { show: false }, stacked: false },
    colors: PALETTE,
    plotOptions: { bar: { borderRadius: 4, columnWidth: "55%" } },
    dataLabels: { enabled: false },
    legend: { position: "top", fontSize: "12px", horizontalAlign: "right" },
    xaxis: { categories, labels: { style: { fontSize: "11px", colors: "#94a3b8" } } },
    yaxis: { labels: { style: { colors: "#94a3b8" } } },
    grid: { borderColor: "#f1f5f9" },
    fill: { opacity: 1 },
  };
  return <ReactApexChart options={options} series={series} type="bar" height={300} />;
}

export function AreaChart({
  categories,
  series,
}: {
  categories: string[];
  series: { name: string; data: number[] }[];
}) {
  const options: ApexOptions = {
    chart: { fontFamily: FONT, type: "area", toolbar: { show: false } },
    colors: ["#3B82F6", "#10B981"],
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 2.5 },
    fill: { type: "gradient", gradient: { opacityFrom: 0.35, opacityTo: 0.02 } },
    legend: { position: "top", horizontalAlign: "right", fontSize: "12px" },
    xaxis: { categories, labels: { style: { fontSize: "11px", colors: "#94a3b8" } } },
    yaxis: { labels: { style: { colors: "#94a3b8" } } },
    grid: { borderColor: "#f1f5f9" },
  };
  return <ReactApexChart options={options} series={series} type="area" height={300} />;
}

export function RadialChart({ value, label }: { value: number; label: string }) {
  const options: ApexOptions = {
    chart: { fontFamily: FONT, type: "radialBar" },
    colors: ["#3B82F6"],
    plotOptions: {
      radialBar: {
        hollow: { size: "62%" },
        dataLabels: {
          name: { fontSize: "12px", color: "#94a3b8", offsetY: 22 },
          value: { fontSize: "26px", fontWeight: 700, color: "#0f172a", offsetY: -14, formatter: (v) => `${v}%` },
        },
      },
    },
    labels: [label],
  };
  return <ReactApexChart options={options} series={[value]} type="radialBar" height={240} />;
}
