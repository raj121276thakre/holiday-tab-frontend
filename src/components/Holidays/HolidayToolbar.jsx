import React from "react";

const HolidayToolbar = ({ searchQuery, setSearchQuery }) => {
  return (
    <div style={{ marginBottom: "20px" }}>
      {/* Breadcrumb */}
      <div style={{ fontSize: "14px", color: "#666" }}>Home &gt; Holiday</div>

      {/* Title */}
      <h2 style={{ margin: "5px 0 15px" }}>Holiday</h2>

      {/* Search */}
      <input
        type="text"
        placeholder="Start typing to search"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        style={{
          width: "100%",
          padding: "8px 12px",
          border: "1px solid #ddd",
          borderRadius: "5px",
        }}
      />
    </div>
  );
};

export default HolidayToolbar;
