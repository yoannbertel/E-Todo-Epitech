import { useState, useEffect } from "react";
import "./Dashboard.css";
import { accountServices } from "../services/account.services";
import { todoServices } from "../services/todo.services";
import logout from "../Image/logout_black.svg"

const Dashboard = () => {

    const daysOfWeek = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
    const monthsOfYear = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']

    const currentDate = new Date()
    const [currentMonth, setCurrentMonth] = useState(currentDate.getMonth())
    const [currentYear, setCurrentYear] = useState(currentDate.getFullYear())
    const [selectedDate, setSelectedDate] = useState(currentDate)
    const [showEventPopup, setShowEventPopup] = useState(false)
    const [events, setEvents] = useState([])
    const [eventTime, setEventTime] = useState({ hours: '00', minutes: "00" })
    const [eventTitle, setEventTitle] = useState('')
    const [eventText, setEventText] = useState('')
    const [eventStatus, setEventStatus] = useState('not started')
    const [editingEvent, setEditingEvent] = useState(null)
    const [userId, setUserId] = useState(null)

    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay()
    const adjustedFirstDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1

    const statusOptions = [
        { value: 'not started', label: 'Non commencé', color: '#6c757d' },
        { value: 'todo', label: 'À faire', color: '#ffc107' },
        { value: 'in progress', label: 'En cours', color: '#00a3ff' },
        { value: 'done', label: 'Terminé', color: '#28a745' }
    ]

    const getStatusColor = (status) => {
        const statusObj = statusOptions.find(s => s.value === status)
        return statusObj ? statusObj.color : '#6c757d'
    }

    const getStatusLabel = (status) => {
        const statusObj = statusOptions.find(s => s.value === status)
        return statusObj ? statusObj.label : 'Non commencé'
    }

    useEffect(() => {
        loadUserData();
    }, []);

    const loadUserData = async () => {
        try {
            const userResponse = await todoServices.getUserId();
            const fetchedUserId = userResponse.id || userResponse.user_id;
            setUserId(fetchedUserId);

            const todosResponse = await todoServices.getAllTodos();

            const formattedEvents = todosResponse.map(todo => {
                let datePart, timePart;

                if (todo.due_time.includes('T')) {
                    const isoString = todo.due_time.replace('Z', '');
                    [datePart, timePart] = isoString.split('T');
                    timePart = timePart.substring(0, 5);
                } else if (todo.due_time.includes(' ')) {
                    [datePart, timePart] = todo.due_time.split(' ');
                } else {
                    return null;
                }

                const [year, month, day] = datePart.split('-');
                const [hours, minutes] = timePart.split(':');

                const todoDate = new Date(
                    parseInt(year),
                    parseInt(month) - 1,
                    parseInt(day),
                    parseInt(hours) + 1,
                    parseInt(minutes)
                );

                const displayHours = String(todoDate.getHours()).padStart(2, '0');
                const displayMinutes = String(todoDate.getMinutes()).padStart(2, '0');
                const displayTime = `${displayHours}:${displayMinutes}`;

                return {
                    id: todo.id,
                    date: todoDate,
                    time: displayTime,
                    title: todo.title,
                    text: todo.description,
                    status: todo.status || 'not started',
                };
            }).filter(Boolean);

            setEvents(formattedEvents);
        } catch (error) {
            console.error("Erreur lors du chargement des données:", error);
        }
    };

    const prevMonth = () => {
        setCurrentMonth((prevMonth => (prevMonth === 0 ? 11 : prevMonth - 1)))
        setCurrentYear((prevYear) => (currentMonth === 0 ? prevYear - 1 : prevYear))
    }

    const nextMonth = () => {
        setCurrentMonth((prevMonth => (prevMonth === 11 ? 0 : prevMonth + 1)))
        setCurrentYear((prevYear) => (currentMonth === 11 ? prevYear + 1 : prevYear))
    }

    const isSameDay = (date1, date2) => {
        return (
            date1.getFullYear() === date2.getFullYear() &&
            date1.getMonth() === date2.getMonth() &&
            date1.getDate() === date2.getDate()
        )
    }

    const handleDayClick = (day) => {
        const clickedDate = new Date(currentYear, currentMonth, day)
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        if (clickedDate >= today || isSameDay(clickedDate, today)) {
            setSelectedDate(clickedDate)
            setShowEventPopup(true)
            setEventTime({ hours: '0', minutes: "0" })
            setEventTitle("")
            setEventText("")
            setEventStatus('not started')
            setEditingEvent(null)
        }
    }

    const handleEventSubmit = async () => {
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');
        const hours = String(parseInt(eventTime.hours) || 0).padStart(2, '0');
        const minutes = String(parseInt(eventTime.minutes) || 0).padStart(2, '0');
        const dueTime = `${year}-${month}-${day} ${hours}:${minutes}`;

        const todoData = {
            title: eventTitle,
            description: eventText,
            due_time: dueTime,
            user_id: userId,
            status: eventStatus
        };

        try {
            if (editingEvent) {
                await todoServices.updateTodo(editingEvent.id, todoData);
            } else {
                await todoServices.createTodo(todoData);
            }

            await loadUserData();
            setEventTime({ hours: '0', minutes: '0' })
            setEventTitle("")
            setEventText("")
            setEventStatus('not started')
            setShowEventPopup(false)
            setEditingEvent(null)
        } catch (error) {
            console.error("Erreur lors de la sauvegarde du todo:", error);
            alert(`Erreur lors de la sauvegarde du todo: ${error.message}`);
        }
    }

    const handleEditEvent = (event) => {
        // Créer une date sans l'heure pour le calendrier
        const dateOnly = new Date(event.date.getFullYear(), event.date.getMonth(), event.date.getDate())

        setSelectedDate(dateOnly)
        setEventTime({
            hours: event.time.split(':')[0],
            minutes: event.time.split(':')[1],
        })
        setEventTitle(event.title || "")
        setEventText(event.text)
        setEventStatus(event.status)
        setEditingEvent(event)
        setShowEventPopup(true)
    }

    const handleDeleteEvent = async (eventId) => {
        try {
            await todoServices.deleteTodo(eventId);
            await loadUserData();
        } catch (error) {
            console.error("Erreur lors de la suppression du todo:", error);
            alert("Erreur lors de la suppression du todo");
        }
    }

    const handleCycleStatus = async (eventId) => {
        try {
            const event = events.find(e => e.id === eventId);
            if (!event) return;

            const statusCycle = ['not started', 'todo', 'in progress', 'done'];
            const currentIndex = statusCycle.indexOf(event.status);
            const nextStatus = statusCycle[(currentIndex + 1) % statusCycle.length];

            const year = event.date.getFullYear();
            const month = String(event.date.getMonth() + 1).padStart(2, '0');
            const day = String(event.date.getDate()).padStart(2, '0');
            const dueTime = `${year}-${month}-${day} ${event.time}`;

            const todoData = {
                title: event.title,
                description: event.text,
                due_time: dueTime,
                user_id: userId,
                status: nextStatus
            };

            await todoServices.updateTodo(eventId, todoData);
            await loadUserData();
        } catch (error) {
            console.error("Erreur lors de la mise à jour du statut:", error);
            alert("Erreur lors de la mise à jour du statut");
        }
    }

    const handleTimeChange = (e) => {
        const { name, value } = e.target
        let cleanValue = value.toString();

        if (name === 'hours') {
            const numValue = Math.min(23, Math.max(0, parseInt(value) || 0));
            cleanValue = numValue.toString();
        } else if (name === 'minutes') {
            const numValue = Math.min(59, Math.max(0, parseInt(value) || 0));
            cleanValue = numValue.toString();
        }

        setEventTime((prevTime) => ({ ...prevTime, [name]: cleanValue }))
    }

    const logging = () => {
        accountServices.Logout()
        window.location.reload(false)
    }

    return (
        <div className='calendar-app'>
            <div className="btn-logging">
                <img src={logout} alt="btn-logout" className="logging" onClick={logging} />
            </div>
            <div className='calendar'>
                <div className="dashboard-header">
                    <h1 className="heading">Dashboard</h1>
                </div>

                <div className="navigate-date">
                    <h2 className="month">{monthsOfYear[currentMonth]}</h2>
                    <h2 className="year">{currentYear}</h2>
                    <div className="buttons">
                        <i className="bx bx-chevron-left" onClick={prevMonth}></i>
                        <i className="bx bx-chevron-right" onClick={nextMonth}></i>
                    </div>
                </div>
                <div className="weekdays">
                    {daysOfWeek.map((day) => (
                        <span key={day}>{day}</span>
                    ))}
                </div>
                <div className="days">
                    {[...Array(adjustedFirstDay).keys()].map((_, index) => (
                        <span key={`empty-${index}`} />
                    ))}

                    {[...Array(daysInMonth).keys()].map((_, day) => (
                        <span
                            key={day + 1}
                            className={
                                day + 1 === currentDate.getDate() &&
                                    currentMonth === currentDate.getMonth() &&
                                    currentYear === currentDate.getFullYear()
                                    ? 'current-day'
                                    : ''
                            }
                            onClick={() => handleDayClick(day + 1)}
                        >
                            {day + 1}
                        </span>
                    ))}
                </div>
            </div>
            <div className="events">
                {showEventPopup && (
                    <div className="event-popup">
                        <div className="time-input">
                            <div className="event-popup-time">Heure</div>
                            <input
                                type="number"
                                name="hours"
                                min={0}
                                max={24}
                                className="hours"
                                value={eventTime.hours}
                                onChange={handleTimeChange}
                            />
                            <input
                                type="number"
                                name="minutes"
                                min={0}
                                max={60}
                                className="minutes"
                                value={eventTime.minutes}
                                onChange={handleTimeChange}
                            />
                        </div>

                        <input
                            type="text"
                            className="event-title-input"
                            placeholder="Titre de l'événement (30 caractères max)"
                            value={eventTitle}
                            onChange={(e) => {
                                if (e.target.value.length <= 30) {
                                    setEventTitle(e.target.value)
                                }
                            }}
                        />

                        <textarea
                            placeholder="Description (Maximum 100 caractères)"
                            value={eventText}
                            onChange={(e) => {
                                if (e.target.value.length <= 100) {
                                    setEventText(e.target.value)
                                }
                            }}
                        ></textarea>

                        <select
                            className="event-status-select"
                            value={eventStatus}
                            onChange={(e) => setEventStatus(e.target.value)}
                        >
                            {statusOptions.map(option => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>

                        <button className="event-popup-btn" onClick={handleEventSubmit}>
                            {editingEvent ? "Modifier le Todo" : "Ajouter un Todo"}
                        </button>
                        <button className="close-event-popup" onClick={() => setShowEventPopup(false)}>
                            <i className='bx bx-x'></i>
                        </button>
                    </div>
                )}
                {events.map((event, index) => (
                    <div
                        className="event"
                        key={index}
                        style={{ backgroundColor: getStatusColor(event.status) }}
                    >
                        <div className="event-date-wrapper">
                            <div className="event-date">
                                {`${event.date.getDate()} ${monthsOfYear[event.date.getMonth()]} ${event.date.getFullYear()}`}
                            </div>
                            <div className="event-time">{event.time}</div>
                        </div>
                        <div className="event-content">
                            <div className="event-status-badge">
                                {getStatusLabel(event.status)}
                            </div>
                            {event.title && <div className="event-title">{event.title}</div>}
                            <div className="event-text">{event.text}</div>
                        </div>
                        <div className="event-buttons">
                            <i
                                className="bx bx-refresh"
                                onClick={() => handleCycleStatus(event.id)}
                                title="Changer le statut"
                            ></i>
                            <i className="bx bx-edit-alt" onClick={() => handleEditEvent(event)}></i>
                            <i className="bx bx-message-alt-x" onClick={() => handleDeleteEvent(event.id)}></i>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Dashboard