import { useState, useEffect, useRef } from 'react';
import '../css/Admin.css';

function AdminPage({ token, onLogout, triggerAlert }) {
    const [events, setEvents] = useState([]);
    const [stats, setStats] = useState({ totalEvents: 0, totalRegistrationsCount: 0 });
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [registrations, setRegistrations] = useState([]);
    const [showRegsModal, setShowRegsModal] = useState(false);
    // 1. Ensure your file state variable starts as clean null at the top of your component:
    const [posterFile, setPosterFile] = useState(null);

    const [showForm, setShowForm] = useState(false);
    const [title, setTitle] = useState('');
    const [date, setDate] = useState('');
    const [venue, setVenue] = useState('');
    const [discription,setDiscription] = useState('');
    const [capacity, setCapacity] = useState('');
    
    const printRef= useRef();

    const printFunction = async (registrations)=>{
        const printcontents = registrations.map((content) => {`<td>${content.name}</td>
        <td>${content,username}</td>
        <td>${content.registeredAt ? new Date(content.registeredAt).toLocaleString() : ''}</td>
        `});
        const w=window.open('','','height==600,width=800');
        w.document.write(`
            <html lang="en">
            <head>
                <meta charset="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <title>inspirante-pranamraj</title>
            </head>
            <body>
                <table border={1}>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Username</th>
                            <th>Registered Time</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>${printcontents}</tr>
                    </tbody>
                </table>
            </body>
            </html>
           `);
        w.document.close();
        w.focus();
        w.print();
        w.close();
    }

    const loadAdminData = async () => {
        try {
            const statsRes = await fetch('http://localhost:3000/api/dashboard', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            const statsData = await statsRes.json();

            const eventsRes = await fetch('http://localhost:3000/api/events', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            const eventsData = await eventsRes.json();

            if (statsRes.ok && eventsRes.ok) {
                setStats({
                    totalEvents: statsData.totalEvents || 0,
                    totalRegistrationsCount: statsData.totalRegistrationsCount || 0
                });
                setEvents(eventsData || []);
            }
        } catch (error) {
            triggerAlert('Network error connecting to backend.');
        }
    };

    useEffect(() => {
        if (token) loadAdminData();
    }, [token]);

    const openRegistrations = async (event) => {
        if (!event || !event._id) return;
        try {
            const res = await fetch(`http://localhost:3000/api/events/${event._id}/registrations`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                setSelectedEvent(event);
                setRegistrations(data.students || []);
                setShowRegsModal(true);
            } else {
                triggerAlert(data.message || `Failed to load registrations (${res.status})`);
            }
        } catch (err) {
            // Network-level error (server down, CORS, etc.)
            triggerAlert('Network error while loading registrations. Is the backend running?');
        }
    };

   

    const handleCreateEvent = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append('title', title);
        formData.append('date', date);
        formData.append('venue', venue);
        formData.append('discription', discription);
        formData.append('capacity', capacity);

        // 🌟 THE CRITICAL GUARD FIX: Ensure posterFile is a true, valid instance of a File object 
        // This strictly prevents empty array states or invalid blocks from breaking your network pipeline stream.
        if (posterFile && posterFile instanceof File) {
            formData.append('poster', posterFile);
        }

        try {
            const response = await fetch('http://localhost:3000/api/events', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (response.ok) {
                triggerAlert('Event with image created successfully!');

                // Clear input states cleanly
                setTitle('');
                setDate('');
                setVenue('');
                setDiscription('');
                setCapacity('');
                setPosterFile(null); // Reset back to a safe null primitive value

                setShowForm(false);
                loadAdminData();
            } else {
                const errData = await response.json();
                triggerAlert(errData.message || 'Failed to create event.');
            }
        } catch (error) {
            triggerAlert('Network error while processing file data.');
        }
    };



    return (
        <div className="adminPage">
            <div className="adminheader">
                <h1>Welcome, Admin!</h1>
                <button className="logout" onClick={onLogout}>Logout</button>
            </div>
            <hr />

            <h3>Events Management
                <span>
                    <button className="createEventButton" onClick={() => setShowForm(!showForm)}>
                        + Create New Event
                    </button>
                </span>
            </h3>

            {showForm && (
                <div className="createEvents" onClick={() => setShowForm(false)}>
                    <form
                        action="Post"
                        className="createEventForm"
                        onClick={(e) => e.stopPropagation()}
                        onSubmit={handleCreateEvent}
                    >
                        <p>Enter Event Name</p>
                        <input
                            type="text"
                            placeholder="Event Name"
                            className="createEventInput"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                        <p>Enter Event Date</p>
                        <input
                            type="date"
                            placeholder="Event Date"
                            className="createEventInput"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                            required
                        />
                        <p>Enter Event Venue</p>
                        <input
                            type="text"
                            placeholder="Event Venue"
                            className="createEventInput"
                            value={venue}
                            onChange={(e) => setVenue(e.target.value)}
                            required
                        />
                        <p>Enter Event Discription</p>
                        <input
                            type="text"
                            placeholder="Event Discription"
                            className="createEventInput"
                            value={discription}
                            onChange={(e) => setDiscription(e.target.value)}
                            required
                        />
                        <p>Enter Maximum Capacity</p>
                        <input
                            type="number"
                            min="1"
                            placeholder="Maximum Capacity"
                            className="createEventInput"
                            value={capacity}
                            onChange={(e) => setCapacity(e.target.value)}
                            required
                        />
                        <p>Upload image/poster</p>
                        <input
                            type="file"
                            accept="image/*"
                            className="createEventInput"
                            onChange={(e) => setPosterFile(e.target.files[0])}
                        />

                        <br />
                        <div className="innerBUtton">
                            <button className="createEventButton" type="submit">
                                Create Event
                            </button>
                            <span><button className="createEventButton" onClick={() => setShowForm(!showForm)}>
                                Cancel
                            </button></span>
                        </div>

                    </form>
                </div>)}

            <div className="counts">
                <div className="countOfEvents"><p style={{margin:0}}>Total Number of Events</p><p style={{fontSize:90,marginTop:0}}>{stats.totalEvents}</p></div>
                <div className="countOfRegistrations"><p style={{ margin: 0 }}>Total Registrations</p><p style={{ fontSize: 90, marginTop: 0 }}>{stats.totalRegistrationsCount}</p></div>
            </div>

            <div className="eventsList">
                <ul className="events">
                    {events.map((event) => {
                        const registered = Number(event.registrationCount) || 0;
                        const capacityNum = Number(event.capacity) || 0;
                        const percent = capacityNum > 0 ? Math.min(100, Math.round((registered / capacityNum) * 100)) : 0;
                        const barClass = `capacityBar ${percent < 50 ? 'green' : percent < 80 ? 'amber' : 'red'}`;

                        return (
                            <li className="event" key={event._id} onClick={() => openRegistrations(event)} style={{ cursor: 'pointer' }}>
                                {event.image && event.image.data ? (
                                    <img
                                        src={`data:${event.image.contentType};base64,${typeof event.image.data === 'string'
                                                ? event.image.data
                                                : btoa(
                                                    // 🌟 CRUCIAL RECONSTRUCTION FIX: 
                                                    // Mongoose embeds the binary chunk inside a deeper .data array layer!
                                                    new Uint8Array(event.image.data.data || event.image.data)
                                                        .reduce((dataString, byte) => dataString + String.fromCharCode(byte), '')
                                                )
                                            }`}
                                        alt="Event Banner Image"
                                        style={{
                                            width: '100%',
                                            height: '160px',
                                            objectFit: 'cover',
                                            borderRadius: '6px',
                                            marginBottom: '12px'
                                        }}
                                    />
                                ) : (
                                    <div style={{
                                        width: '100%',
                                        height: '160px',
                                        backgroundColor: '#f0f0f0',
                                        borderRadius: '6px',
                                        marginBottom: '12px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#666',
                                        fontSize: '14px'
                                    }}>
                                        No Banner Artwork Available
                                    </div>
                                )}

                                <h4>{event.title}</h4>
                                <p>Date: {event.date}</p>
                                <p>Venue: {event.venue}</p>
                                <p>Discription: {event.discription}</p>
                                <p>Capacity: {capacityNum}</p>

                                <div className="capacityBarContainer">
                                    <div
                                        className={barClass}
                                        style={{ width: `${percent}%` }}
                                        title={`${percent}% full`}
                                        role="progressbar"
                                        aria-valuemin={0}
                                        aria-valuemax={capacityNum}
                                        aria-valuenow={registered}
                                    />
                                </div>

                                <p style={{ marginTop: '6px' }}>{registered} / {capacityNum} registered ({percent}%)</p>
                            </li>
                        );
                    })}
                    {events.length === 0 && <p style={{ padding: '15px' }}>No events created yet.</p>}
                </ul>
            </div>

            {showRegsModal && selectedEvent && (
                <div className="createEvents" onClick={() => setShowRegsModal(false)}>
                    <div className="createEventForm" onClick={(e) => e.stopPropagation()} style={{ minWidth: '380px' }}>
                        <div ref={printRef}>
                        <h3>Registered Students for: {selectedEvent.title}</h3>
                        <div style={{ maxHeight: '320px', overflow: 'auto', width: '100%' }}>
                            {registrations.length === 0 && <p style={{ padding: '12px' }}>No registrations yet.</p>}
                            <ul className="regsList">
                                {registrations.map((s) => (
                                    <li key={s.id || s._id} className="regsItem">
                                        <div>
                                            <strong>{s.name || s.username}</strong>
                                            <div className="regsMeta">{s.username}</div>
                                        </div>
                                        <div className="regsMeta">{s.registeredAt ? new Date(s.registeredAt).toLocaleString() : ''}</div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        </div>
                        <div style={{ marginTop: '12px' }}>
                            <button className="createEventButton" onClick={() => setShowRegsModal(false)}>Close</button>
                            <button className="createEventButton" onClick={() => printFunction(registrations.map(i=>i.id))}>Print</button>
                        </div>          
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminPage;
