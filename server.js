const express = require("express");
const cors = require("cors");

require("dotenv").config();

const app = express();

const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ======================================================
// DATABASE
// ======================================================

require("./config/db");


// ======================================================
// MIDDLEWARE
// ======================================================

app.use(cors());

app.use(express.json());


// ======================================================
// REQUEST LOGGER
// ======================================================

app.use((req, res, next) => {

    console.log(
        `${req.method} ${req.originalUrl}`
    );

    next();
});




// ======================================================
// ROUTES
// ======================================================


app.use(
    "/api/setting",
    require("./routes/setting/settingRoute")
);

app.use(
    "/api/branch",
    require("./routes/setting/branchRoute")
);

app.use(
    "/api/dashboard",
    require("./routes/dashboard")
);

app.use(
    "/api/auth",
    require("./routes/authRoutes")
);

app.use(
    "/api/session",
    require("./routes/academicmasters/sessionroutes")
);

app.use(
    "/api/course",
    require("./routes/academicmasters/courseroutes")
);

app.use(
    "/api/country",
    require("./routes/locationmaster/countryroutes")
);
app.use(
    "/api/state",
    require("./routes/locationmaster/stateroutes")
);
app.use(
    "/api/city",
    require("./routes/locationmaster/cityroutes")
);


app.use(
    "/api/class",
    require("./routes/academicMasters/classRoutes")
);
app.use(
    "/api/section",
    require("./routes/academicMasters/sectionRoutes")
);
app.use(
    "/api/subject",
    require("./routes/academicMasters/subjectRoutes")
);
app.use(
    "/api/house",
    require("./routes/academicMasters/houseRoutes")
);
app.use(
    "/api/nationality",
    require("./routes/personalmasters/nationalityRoutes")
);
app.use(
    "/api/religion",
    require("./routes/personalmasters/religionRoutes")
);
app.use(
    "/api/category",
    require("./routes/personalmasters/categoryRoutes")
);
app.use(
    "/api/caste",
    require("./routes/personalmasters/casteRoutes")
);

app.use(
    "/api/enquiry",
    require("./routes/enquiryRoutes")
);

app.use(
    "/api/student",
    require("./routes/student/studentRoutes")
);

app.use(
    "/api/student-history",
    require("./routes/student/studentHistoryRoutes")
);

// ======================================================
// employee 
// ======================================================
app.use(
    "/api/department",
    require("./routes/employee/departmentRoutes")
);
app.use(
    "/api/subdepartment",
    require("./routes/employee/subdepartmentRoutes")
);
app.use(
    "/api/designation",
    require("./routes/employee/designationRoutes")
);
app.use(
    "/api/employee",
    require("./routes/employee/employeeRoutes")
);
app.use(
    "/api/holiday",
    require("./routes/employee/holidayRoutes")
);
app.use(
    "/api/fees",
    require("./routes/fees/feesRoutes")
);
// ============================= Event =========================
app.use(
    "/api/event",
    require("./routes/event/eventRouter")
);
// ============================= TRANSPORT =========================
app.use(
    "/api/month",
    require("./routes/transport/month/monthRouter")
);
app.use(
    "/api/vehicle",
    require("./routes/transport/vehicle/vehicleRouter")
);
app.use(
    "/api/route",
    require("./routes/transport/route/routeRouter")
);
app.use(
    "/api/destination",
    require("./routes/transport/destination/destinationRouter")
);
app.use(
    "/api/driver",
    require("./routes/transport/driver/driverRouter")
);
app.use(
    "/api/vehicletiming",
    require("./routes/transport/vehicletiming/vehicletimingRouter")
);

// app.use(
//     "/api/allocation",
//     require("./routes/transport/allocation/allocationRoutes")
// );
// ==================================================
// SEAT ALLOCATION
// ==================================================

app.use(
    "/api/allocation",
    require("./routes/transport/allocation/allocationRoutes")
);


// ======================================================
// SERVER
// ======================================================

const PORT = process.env.PORT || 5000;

app.listen(
    PORT,
    () => {

        console.log(
            `Server running on http://localhost:${PORT}`
        );

    }
);