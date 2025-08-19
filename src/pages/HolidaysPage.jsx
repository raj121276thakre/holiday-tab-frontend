import React from "react";
import HolidayToolbar from "../components/Holidays/HolidayToolbar";
import HolidayCalendar from "../components/Holidays/HolidayCalendar";

const HolidaysPage = () => {
  return (
    <div style={{ padding: "20px" }}>
      {/* <HolidayToolbar /> */}
      <HolidayCalendar />
    </div>
  );
};

export default HolidaysPage;
