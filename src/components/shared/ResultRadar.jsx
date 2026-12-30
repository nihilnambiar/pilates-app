import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from "recharts";

export default function ResultRadar({ data, color }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <RadarChart data={data} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
        <PolarGrid stroke="#081a4a" strokeOpacity={0.25} />
        <PolarAngleAxis dataKey="subject" tick={{ fill: "#081a4a", fontSize: 15 }} />
        <Radar dataKey="value" stroke={color} fill={color} fillOpacity={0.3} strokeWidth={3} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
