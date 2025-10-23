import React, { useState } from "react";
import PropTypes from "prop-types";
// import api from "helpers/Api";
// import { isEmpty } from "lodash";
// import moment from "moment";

const StockMovementDetails = ({ data, name, statusPayload, productName }) => {
  const tableStyle = {
    border: "1.5px solid rgb(228, 225, 225)",
    borderCollapse: "collapse",
    borderRadius: "4px",
    fontFamily: "Poppins",
    marginTop: "20px",
    marginLeft: "20px", // Add left margin
    marginRight: "20px", // Add right margin
    // overflowX: "auto",
  };

  const thStyle = {
    border: "1.5px solid rgb(228, 225, 225)",
    borderCollapse: "collapse",
    fontFamily: "Poppins",
    backgroundColor: "#f2f3f3",
    padding: "17px",
    fontSize: "13px",
    width: "150px",
  };

  const tdStyle = {
    border: "1.5px solid rgb(228, 225, 225)",
    borderCollapse: "collapse",
    fontFamily: "Poppins",
    fontSize: "12px",
    padding: "15px 20px",
  };

  // const [btnLoader, setBtnLoader] = useState(false);

  const [tableData, setTableData] = useState(data); // Full table data
  const itemsPerPage = 30; // Items to display per page
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState(""); // Search input
  // const [filteredData, setFilteredData] = useState(data); // Holds filtered results
  const [isLoading, setIsLoading] = useState(false);

  // Handle search
  // const handleSearch = (e) => {

  //   setFilteredData(filtered);
  //   setSearchTerm(lowerCaseSearchTerm);
  //   setTableData(data);
  //   setCurrentPage(1); // Reset to the first page on search
  // };
  const lowerCaseSearchTerm = searchTerm;

  const filtered = tableData.filter((item) =>
    Object.values(item).some((value) =>
      String(value).toLowerCase().includes(lowerCaseSearchTerm.toLowerCase())
    )
  );

  // Calculate current page data
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  // Paginate filteredData
  const currentPageData = filtered.slice(startIndex, endIndex);

  // Handle page changes
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  // Pagination buttons
  const renderPaginationButtons = () => {
    const buttons = [];
    const displayPages = 5; // Number of buttons to display
    const start = Math.max(1, currentPage - Math.floor(displayPages / 2));
    const end = Math.min(start + displayPages - 1, totalPages);

    for (let i = start; i <= end; i++) {
      buttons.push(
        <button
          key={i}
          style={{
            backgroundColor: currentPage === i ? "#E40D8C" : "#FFFFFF",
            color: currentPage === i ? "white" : "#74788D",
            border:
              currentPage === i ? "1px solid #E40D8C" : "1px solid #74788D",
            padding: "5px 10px",
            marginRight: "5px",
            cursor: "pointer",
          }}
          onClick={() => handlePageChange(i)}
          disabled={currentPage === i}
        >
          {i}
        </button>
      );
    }
    return buttons;
  };

  const downloadFile = ({ csvdata, fileName, fileType }) => {
    const blob = new Blob([csvdata], { type: fileType });

    const a = document.createElement("a");
    a.download = fileName;
    a.href = window.URL.createObjectURL(blob);
    const clickEvt = new MouseEvent("click", {
      view: window,
      bubbles: true,
      cancelable: true,
    });
    a.dispatchEvent(clickEvt);
    a.remove();
  };

  const downloadCsv = () => {
    setIsLoading(true);

    const ExportDataTable =
      filtered.length > 0
        ? filtered.map((item, index) => {
            return {
              _id: index,
              sNo: index + 1,
              date: item.date ? item.date : "",
              productName: item.productName ? item.productName : "",
              sku: item.sku ? item.sku : "",
              movementType: item.transactionType ? item.transactionType : "",
              refNo: item.refNo ? item.refNo : "",
              inwardQty: item.inwardQty ? item.inwardQty : "",
              outwardQty: item.outwardQty ? item.outwardQty : "",
              balanceQty: item.balanceQty ? item.balanceQty : "",
              remarks: item.notes ? item.notes : "",
            };
          })
        : [];
    setTimeout(() => {
      let headerData = [
        `S.No,Date,Product Name, SKU, Movement Type, Ref. No, Inward Qty, Outward Qty,Balance Qty, Stock Value, Remarks`,
      ];
      let usersCsv = ExportDataTable.reduce((acc, user) => {
        const {
          sNo,
          date,
          productName,
          sku,
          movementType,
          refNo,
          inwardQty,
          outwardQty,
          balanceQty,
          stockValue,
          remarks,
        } = user;
        acc.push([
          sNo,
          date,
          productName,
          sku,
          movementType,
          refNo,
          inwardQty,
          outwardQty,
          balanceQty,
          stockValue,
          remarks,
        ]);

        return acc;
      }, []);
      downloadFile({
        csvdata: [...headerData, ...usersCsv].join("\n"),
        fileName: "StockMovementDetails.csv",
        fileType: "text/csv",
      });
      setIsLoading(false);
    }, 500);
  };
  // const [assignData, setAssignData] = useState({
  //   assignFromDate: "",
  //   assignToDate: "",
  //   tatFromDate: "",
  //   tatToDate: "",
  // });
  // const handleChange = (e) => {
  //   setAssignData({ ...assignData, [e.target.name]: e.target.value });
  // };
  // const resetForm = () => {
  //   setAssignData({
  //     assignFromDate: "",
  //     assignToDate: "",
  //     tatFromDate: "",
  //     tatToDate: "",
  //   });
  //   setSearchTerm("");
  //   setFilteredData(data);
  //   setTableData(data);
  // };

  // apply filter
  // const applyFilter = () => {
  //   setBtnLoader(true);
  //   var searchFromDate =
  //     assignData && assignData.assignFromDate
  //       ? moment(assignData.assignFromDate).format("YYYY-MM-DD")
  //       : "";
  //   var searchToDate =
  //     assignData && assignData.assignToDate
  //       ? moment(assignData.assignToDate).format("YYYY-MM-DD")
  //       : "";
  //   var searchTatFromDate =
  //     assignData && assignData.tatFromDate
  //       ? moment(assignData.tatFromDate).format("YYYY-MM-DD")
  //       : "";
  //   var searchTatToDate =
  //     assignData && assignData.tatToDate
  //       ? moment(assignData.tatToDate).format("YYYY-MM-DD")
  //       : "";
  //   //clientpending album 2
  //   var searchvalue = {};

  //   if (searchFromDate) {
  //     searchvalue.assignedFromDate = searchFromDate;
  //   }
  //   if (searchToDate) {
  //     searchvalue.assignedToDate = searchToDate;
  //   }
  //   if (searchTatFromDate) {
  //     searchvalue.tatFromDate = searchTatFromDate;
  //   }
  //   if (searchTatToDate) {
  //     searchvalue.tatToDate = searchTatToDate;
  //   }
  //   searchvalue = { ...searchvalue, ...statusPayload };

  //   api
  //     .post(`/get_Production_Deliverable_processStatus_new`, searchvalue)
  //     .then((response) => {
  //       const statusData = !isEmpty(response.data.data)
  //         ? response.data.data
  //         : [];

  //       setTableData(statusData);
  //       setFilteredData(statusData);
  //       setBtnLoader(false);
  //     })
  //     .catch((error) => {
  //       Promise.reject(error);
  //     });
  // };
  return (
    <div style={{ overflowX: "auto", fontFamily: "Poppins" }}>
      <div className="container">
        <h5 style={{ marginTop: "20px", color: "#495057", fontSize: "18px" }}>
          {name}
        </h5>
        {/* <div style={{ display: "flex", marginTop: "15px", padding: "25px" }}>
          <div style={{ flex: "0 0 25%", marginRight: "40px" }}>
            <div style={{ fontWeight: "bold" }}>Assign From Date</div>
            <input
              type="date"
              name="assignFromDate"
              value={assignData.assignFromDate}
              max={assignData.assignToDate}
              onChange={(e) => handleChange(e)}
              style={{ width: "100%", padding: "10px", marginTop: "5px" }}
            />
          </div>
          <div style={{ flex: "0 0 25%" }}>
            <div style={{ fontWeight: "bold" }}>Assign To Date</div>
            <input
              type="date"
              name="assignToDate"
              value={assignData.assignToDate}
              min={assignData.assignFromDate}
              onChange={(e) => handleChange(e)}
              style={{ width: "100%", padding: "10px", marginTop: "5px" }}
            />
          </div>
          <div style={{ flex: "0 0 25%" }}>
            <div style={{ fontWeight: "bold" }}>Tat From Date</div>
            <input
              type="date"
              name="tatFromDate"
              value={assignData.tatFromDate}
              max ={assignData.tatToDate}
              onChange={(e) => handleChange(e)}
              style={{ width: "100%", padding: "10px", marginTop: "5px" }}
            />

          </div>
          <div style={{ flex: "0 0 25%" }}>
            <div style={{ fontWeight: "bold" }}>Tat To Date</div>
            <input
              type="date"
              name="tatToDate"
              value={assignData.tatToDate}
              min={assignData.tatFromDate}
              onChange={(e) => handleChange(e)}
              style={{ width: "100%", padding: "10px", marginTop: "5px" }}
            />
          </div>
        </div> */}
        {/* 
        <div
          style={{
            display: "flex",
            gap: "20px",
            marginTop: "15px",
            padding: "25px",
          }}
        >
          {[
            {
              label: "Assign From Date",
              name: "assignFromDate",
              value: assignData.assignFromDate,
              max: assignData.assignToDate,
            },
            {
              label: "Assign To Date",
              name: "assignToDate",
              value: assignData.assignToDate,
              min: assignData.assignFromDate,
            },
            {
              label: "Tat From Date",
              name: "tatFromDate",
              value: assignData.tatFromDate,
              max: assignData.tatToDate,
            },
            {
              label: "Tat To Date",
              name: "tatToDate",
              value: assignData.tatToDate,
              min: assignData.tatFromDate,
            },
          ].map((input, index) => (
            <div key={index} style={{ flex: 1 }}>
              <div style={{ fontWeight: "bold" }}>{input.label}</div>
              <input
                type="date"
                name={input.name}
                value={input.value}
                min={input.min}
                max={input.max}
                onChange={(e) => handleChange(e)}
                style={{ width: "100%", padding: "10px", marginTop: "5px" }}
              />
            </div>
          ))}
        </div>

        <div style={{ marginTop: "30px", textAlign: "right" }}>
          <button
            type="button"
            onClick={resetForm}
            style={{
              backgroundColor: "#dc3545",
              color: "#fff",
              padding: "10px 20px",
              border: "none",
              borderRadius: "5px",
              marginRight: "15px",
              cursor: "pointer",
            }}
          >
            Reset
          </button>
          <button
            type="submit"
            onClick={applyFilter}
            style={{
              backgroundColor: "#28a745",
              color: "#fff",
              padding: "10px 20px",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            {btnLoader ? "Loading..." : "Apply Filter"}
          </button>
        </div> */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginTop: "20px",
            justifyContent: "space-between",
            paddingRight: "29px",
            paddingLeft: "29px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                padding: "10px",
                border: "1px solid #ccc",
                borderRadius: "5px",
                marginRight: "10px", // Space between input and button
                width: "150px",
              }}
            />
            {/* <button
              style={{
                backgroundColor: "#28a745", // Success color
                color: "#fff", // Text color
                border: "none", // No border
                borderRadius: "5px", // Rounded corners
                cursor: "pointer", // Pointer cursor
                width: "35px", // Fixed width
                height: "35px", // Fixed height to match input height
                display: "flex", // Flexbox for centering
                alignItems: "center", // Center vertically
                justifyContent: "center", // Center horizontally
                position: "relative", // Relative positioning for the icon
              }}
              onClick={handleSearch}
            > */}
            {/* Circle for search icon (lens) */}
            {/* <div
                style={{
                  width: "12px", // Circle width
                  height: "12px", // Circle height
                  border: "2px solid white", // Circle color
                  borderRadius: "50%", // Makes the div circular
                  position: "absolute", // Position it inside the button
                  top: "45%", // Center vertically
                  left: "45%", // Center horizontally
                  transform: "translate(-50%, -50%)", // Adjust for exact centering
                }}
              />
              <div
                style={{
                  width: "2px", // Handle width
                  height: "8px", // Handle height
                  backgroundColor: "white", // Handle color
                  position: "absolute", // Position it relative to the circle
                  top: "80%", // Adjust to position the handle just below the circle
                  left: "65%", // Move to the right side of the circle (to mirror it)
                  transform: "translate(-50%, -100%) rotate(-45deg)", // Adjust for exact positioning and angle (mirror the rotation)
                }}
              /> */}
            {/* </button> */}
          </div>

          <button
            style={{
              // Button color
              background: "white",
              padding: "10px 15px", // Padding for button
              border: "1px solid lightgray", // No border
              borderRadius: "5px", // Rounded corners
              cursor: "pointer", // Pointer cursor
              fontFamily: "Poppins",
            }}
            onClick={() => downloadCsv(statusPayload)}
          >
            {isLoading ? "Downloading..." : "Download"}
          </button>
        </div>
      </div>
      <div
        style={{
          overflowX: "auto",
          maxWidth: "1300px",
          maxHeight: "500px",
          marginTop: "20px",
          padding: "0 10px",
        }}
      >
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Date</th>
              <th style={thStyle}>Product Name</th>
              <th style={thStyle}>SKU</th>
              <th style={thStyle}>Movement Type</th>
              <th style={thStyle}>Ref. No</th>
              <th style={thStyle}>Inward Qty</th>
              <th style={thStyle}>Outward Qty</th>
              <th style={thStyle}>Balance Qty</th>
              <th style={thStyle}>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {currentPageData && currentPageData.length > 0 ? (
              currentPageData.map((item, index) => {
                return (
                  <>
                    <tr key={index}>
                      <td style={tdStyle}>{item.date ? item.date : ""}</td>
                      <td style={tdStyle}>{productName ? productName : ""}</td>
                      <td style={tdStyle}>
                        {item.sku !== undefined ? item.sku : ""}
                      </td>
                      <td style={tdStyle}>
                        {item.transactionType ? item.transactionType : ""}
                      </td>
                      <td style={tdStyle}>{item.refNo ? item.refNo : ""}</td>
                      <td style={tdStyle}>
                        {item.inwardQty ? item.inwardQty : ""}
                      </td>
                      <td style={tdStyle}>
                        {item.outwardQty ? item.outwardQty : ""}
                      </td>
                      <td style={tdStyle}>
                        {item.balanceQty ? item.balanceQty : ""}
                      </td>
                      <td style={tdStyle}>{item.notes ? item.notes : ""}</td>
                    </tr>
                  </>
                );
              })
            ) : (
              <>
                <tr key={0}>
                  <td colSpan={19} style={{ ...tdStyle, textAlign: "center" }}>
                    No record found
                  </td>
                </tr>
              </>
            )}
          </tbody>
        </table>
      </div>
      <div
        className="pagination"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          // paddingRight: "58px",
          paddingLeft: "29px",
          marginTop: "20px",
        }}
      >
        {/* Showing rows information */}
        <p style={{ margin: "0", float: "left", fontSize: "12px" }}>
          Showing rows {filtered.length > 0 ? startIndex + 1 : 0} to{" "}
          {Math.min(endIndex, filtered.length)} of {tableData.length}
        </p>
        {/* Pagination buttons */}
        <div style={{ float: "right" }}>
          <button
            style={{
              backgroundColor: "#FFFFFF",
              color: "#74788D",
              border: "1px solid #74788D",
              padding: "5px 10px",
              marginRight: "5px",
              cursor: "pointer",
            }}
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Prev
          </button>
          {renderPaginationButtons()}
          <button
            style={{
              backgroundColor: "#FFFFFF",
              color: "#74788D",
              border: "1px solid #74788D",
              padding: "5px 10px",
              marginRight: "5px",
              cursor: "pointer",
            }}
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

StockMovementDetails.propTypes = {
  data: PropTypes.array.isRequired,
  dispatch: PropTypes.func.isRequired,
  statusPayload: PropTypes.object.isRequired,
  name: PropTypes.string.isRequired,
  dateFormat: PropTypes.string,
};

export default StockMovementDetails;
