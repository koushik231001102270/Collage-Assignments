import React from "react";
import { Title } from "../../components/Title";
import { Notice } from "../components/Notice";
import { activityCleared } from "../store/activitySlice";
import { useAppDispatch, useAppSelector } from "../store/typed";
import { block, clampOneLine, hint, labelRow, meta, pill } from "../ui";

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const ActivityPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const events = useAppSelector((state) => state.activity.events);

  return (
    <div style={block}>
      <div style={labelRow}>
        <Title>Activity — {events.length}</Title>
        {events.length > 0 && <button onClick={() => dispatch(activityCleared())} style={pill}>Clear</button>}
      </div>
      <span style={hint}>
        The analytics middleware records these events. The logger middleware prints every action, the slices it changed and request timings in the browser console.
      </span>
      {events.length === 0 ? (
        <Notice message="No activity yet. Add something to the cart." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          {events.map((event, index) => (
            <div key={event.id} style={{
              background: "var(--secondary)", borderRadius: getBorderRadius(index, events.length),
              display: "flex", alignItems: "center", gap: "16px", padding: "14px 18px",
            }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: 0, flex: 1 }}>
                <span style={{ fontSize: "16px", color: "var(--default)", ...clampOneLine }}>{event.label}</span>
                {event.detail && (
                  <span style={{ fontSize: "12px", letterSpacing: "0.5px", color: "var(--subdued)", opacity: 0.7, ...clampOneLine }}>
                    {event.detail}
                  </span>
                )}
              </div>
              <span style={{ ...meta, flexShrink: 0 }}>{new Date(event.at).toLocaleTimeString("en-GB")}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};