import { useTheme } from "@material-ui/core/styles";
import React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import CustomTooltip from "./CustomTooltip";

export function SmallPie({ chartData }) {
  const theme = useTheme();
  const total = (chartData || []).reduce(
    (a, c) => a + (Number(c.value) || 0),
    0
  );
  // Sem dados: anel neutro (antes ficava um círculo cinza "vazio").
  const data = total
    ? chartData
    : [{ name: "-", value: 1, color: theme.palette.divider }];

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius="72%"
            outerRadius="96%"
            paddingAngle={total && data.length > 1 ? 3 : 0}
            stroke="none"
            fill={theme.palette.primary.main}
            dataKey="value"
            animationDuration={700}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          {total ? <Tooltip content={<CustomTooltip />} cursor={true} /> : null}
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
