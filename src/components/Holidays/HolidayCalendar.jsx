import React, { useState, useEffect, useRef  } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import listPlugin from "@fullcalendar/list";
import interactionPlugin from "@fullcalendar/interaction";
import { Modal, Button, Form } from "react-bootstrap";
import "./HolidayCalendar.css";
import "bootstrap/dist/css/bootstrap.min.css";
import axios from "axios";
import HolidayToolbar from "./HolidayToolbar";

const HolidayCalendar = () => {
  const [events, setEvents] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const calendarRef = useRef(null);


  const [show, setShow] = useState(false);
  const [newHoliday, setNewHoliday] = useState({
    title: "",
    date: "",
    description: "",
  });

  

  // ✅ Fetch holidays from backend
  useEffect(() => {
    axios
      .get("http://localhost:8080/api/holidays")
      .then((res) => setEvents(res.data))
      .catch((err) => console.error("Error fetching holidays", err));
  }, []);

  useEffect(() => {
  if (!searchQuery.trim()) return;

  const query = searchQuery.toLowerCase();

  // find first matching event
  const matchedEvent = events.find((event) => {
    const dateVariants = formatDateVariants(event.date);
    return (
      event.title.toLowerCase().includes(query) ||
      dateVariants.some((v) => v.includes(query))
    );
  });

  if (matchedEvent && calendarRef.current) {
    const calendarApi = calendarRef.current.getApi();
    calendarApi.gotoDate(new Date(matchedEvent.date)); // jump to event month/day
  }
}, [searchQuery, events]);



  const formatDateVariants = (dateStr) => {
  const d = new Date(dateStr);
  if (isNaN(d)) return []; // invalid date

  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  return [
    `${day}-${month}-${year}`,     // 20-08-2025
    `${day}-${month}-${String(year).slice(-2)}`, // 20-08-25
    `${day}-${d.getMonth() + 1}-${year}`, // 20-8-2025
    `${day}-${d.getMonth() + 1}-${String(year).slice(-2)}`, // 20-8-25
    `${year}-${month}-${day}`,     // 2025-08-20
    `${day} ${d.toLocaleString("default", { month: "long" })}`, // 20 August
    `${day} ${d.toLocaleString("default", { month: "short" })}`, // 20 Aug
  ].map(s => s.toLowerCase());
};


  // ✅ Filter & Highlight Events
const filteredEvents = events.map((event) => {
  const hasQuery = searchQuery.trim() !== "";
  const query = searchQuery.toLowerCase();

  const dateVariants = formatDateVariants(event.date);

  const matches =
    hasQuery &&
    (event.title.toLowerCase().includes(query) ||
     dateVariants.some(v => v.includes(query)));

  return {
    ...event,
    start: event.date,
    backgroundColor: matches ? "#ffeb3b" : "#3788d8",
    borderColor: matches ? "#fbc02d" : "#3788d8",
    textColor: matches ? "#000" : "#fff",
  };
});


  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  // ✅ Save holiday to backend
  const handleSave = () => {
    if (newHoliday.title && newHoliday.date) {
      axios
        .post("http://localhost:8080/api/holidays", newHoliday)
        .then((response) => {
          // Update state with newly added holiday
          setEvents([
            ...events,
            {
              id: response.data.id,
              title: response.data.title,
              date: response.data.date,
            },
          ]);
          setNewHoliday({ title: "", date: "", description: "" });
          setShow(false);
        })
        .catch((error) => {
          console.error("Error saving holiday:", error);
        });
    }
  };

  return (
    <div style={{ background: "#fff", padding: "15px", borderRadius: "8px" }}>
      {/* Toolbar with search */}
      <HolidayToolbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      {/* Add Holiday Button */}
      <div style={{ marginBottom: "10px", textAlign: "right" }}>
        <Button variant="primary" onClick={handleShow}>
          + Add Holiday
        </Button>
      </div>

      {/* Calendar */}
      <FullCalendar
        ref={calendarRef} 
        plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: "prev today next",
          center: "title",
          right: "dayGridMonth,timeGridWeek,timeGridDay,listWeek",
        }}
        events={filteredEvents}
        height="75vh"
      />

      {/* Add Holiday Modal */}
      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Add Holiday</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group controlId="holidayName">
              <Form.Label>Holiday Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter holiday name"
                value={newHoliday.title}
                onChange={(e) =>
                  setNewHoliday({ ...newHoliday, title: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group controlId="holidayDate" className="mt-3">
              <Form.Label>Date</Form.Label>
              <Form.Control
                type="date"
                value={newHoliday.date}
                onChange={(e) =>
                  setNewHoliday({ ...newHoliday, date: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group controlId="holidayDesc" className="mt-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter description"
                value={newHoliday.description}
                onChange={(e) =>
                  setNewHoliday({ ...newHoliday, description: e.target.value })
                }
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Save Holiday
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default HolidayCalendar;
