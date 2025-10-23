/* eslint eqeqeq: "off" */
import React, { useEffect, useRef, useState } from "react";
import MetaTags from "react-meta-tags";
import PropTypes from "prop-types";
import { Col, Row, Skeleton, DatePicker, Spin } from "antd";
import "./index.css";
import { DownloadOutlined, PrinterFilled } from "@ant-design/icons";
// import { useHistory } from "react-router";
import { BiCalendar } from "react-icons/bi";
import { useDispatch, useSelector } from "react-redux";
import { loadLedgerStatmentList } from "../../store/parties/actions";
import moment from "moment";
import { isEmpty } from "lodash";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import ReactToPrint from "react-to-print-advanced";
import useMedia from "use-media-antd-query";

const LedgerStatement = (props) => {
  const dispatch = useDispatch();
  const media = useMedia();
  const { RangePicker } = DatePicker;

  const startOfMonth = moment().startOf("month").format("YYYY-MM-DD");
  const endOfMonth = moment().endOf("month").format("YYYY-MM-DD");

  const itemListId = {
    organizationId: props.organizationId,
    partyorvendorId: props.partyId,
    dateFrom: startOfMonth,
    dateTo: endOfMonth,
  };

  //organisation id from login response
  const userValues = localStorage.getItem("authData");

  const userNameDetails = JSON.parse(userValues);

  const userName = !isEmpty(userNameDetails) ? userNameDetails.user.name : "";
  const userMobile = !isEmpty(userNameDetails)
    ? userNameDetails.user.mobileNo
    : "";

  //initial state values
  const [loading, setLoading] = useState(false);
  // const [mouseEnter, setMouseEnter] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [ledgerData, setLedgerData] = useState({
    startMonth: "",
    endMonth: "",
    startOfMonth: "",
    endOfMonth: "",
  });

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 2000);
    dispatch(loadLedgerStatmentList(itemListId));
    setLedgerData({
      startMonth: "",
      endMonth: "",
      startOfMonth: startOfMonth,
      endOfMonth: endOfMonth,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (props.ledgerLoading) {
      dispatch(loadLedgerStatmentList(itemListId));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.ledgerLoading]);

  const { ledger_statement_list = [] } = useSelector((state) => state.Parties);

  //state data's
  const [selectDays, setSelectDays] = useState([]);
  console.log(selectDays, "selectDays");

  const ledgerStatementTable =
    ledger_statement_list && ledger_statement_list.length > 0
      ? ledger_statement_list.map((data, index) => {
          return {
            date: data.date !== null ? data.date : "",
            voucher: data.voucher,
            key: index + 1,
            credit:
              data.credit !== null && !isEmpty(data.credit) ? data.credit : 0,
            debit:
              data.debit != null || data.debit != undefined ? data.debit : 0,
            tdsDeductParty:
              data.tdsDeductedByParty !== null ? data.tdsDeductedByParty : 0,
            tdsDeductSelf: data.tdsDeductedBySelf ? data.tdsDeductedBySelf : 0,
            balance: data.balance && data.balance !== null ? data.balance : 0,
          };
        })
      : [];

  const calculateTotals = (rows) => {
    let credit = 0;
    let debit = 0;
    let tdsDeductParty = 0;
    let tdsDeductSelf = 0;
    let balance = 0;

    rows.forEach((data) => {
      credit += parseFloat(data.credit) || 0;
      debit += parseFloat(data.debit) || 0;
      tdsDeductParty += parseFloat(data.tdsDeductParty) || 0;
      tdsDeductSelf += parseFloat(data.tdsDeductSelf) || 0;
      balance += parseFloat(data.balance) || 0;
    });

    return { credit, debit, tdsDeductParty, tdsDeductSelf, balance };
  };

  const [totals, setTotals] = useState({
    credit: 0,
    debit: 0,
    tdsDeductParty: 0,
    tdsDeductSelf: 0,
    balance: 0,
  });

  useEffect(() => {
    const total = calculateTotals(ledgerStatementTable);
    setTotals(total);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ledger_statement_list]);
  const stockRef = useRef(null);
  const handleDownloadPDF = () => {
    const content = stockRef.current;
    // Specify the id of the element you want to convert to PDF
    setDownloadLoading(true);
    setTimeout(() => {
      html2canvas(content, {
        scale: 1.4,
        useCORS: true,
        logging: false,
        willReadFrequently: false, // helps reduce memory load
      }).then((canvas) => {
        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF("p", "mm", "a4");
        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = 210; // A4 width in mm
        // const pdfHeight = 297; // A4 height in mm
        const imgWidth = pdfWidth - 17; // add margin if needed
        const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
        pdf.addImage(imgData, "PNG", 8, 10, imgWidth, imgHeight);
        pdf.save(`${"Ledger-statement"}.pdf`);
        // Specify the name of the downloaded PDF file
      });
      setDownloadLoading(false);
    }, 1200);
  };

  const [partyPrint, setPartyPrint] = useState(false);

  return (
    <React.Fragment>
      <div className="">
        <MetaTags>
          <title>Parties | Mbook</title>
        </MetaTags>
      </div>

      <Row className="border-solid pb-4 mb-4 rounded-sm bg-[#ffffff]">
        <Col md={24} lg={24} xl={24} xxl={24} sm={24} xs={24}>
          <Row>
            <Col md={24} lg={8} xl={8} xxl={8} sm={24} xs={24} className="pr-3">
              {loading ? (
                <Skeleton.Input className="w-[100%]"></Skeleton.Input>
              ) : (
                <RangePicker
                  style={{
                    width: "100%",
                    height: 40,
                  }}
                  onChange={(date, dateString) => {
                    console.log(date, "date");
                    setSelectDays(dateString);
                    if (dateString) {
                      const startMonth =
                        dateString && dateString.length > 0
                          ? dateString[0]
                          : "";
                      const endMonth =
                        dateString && dateString.length > 0
                          ? dateString[1]
                          : "";
                      const ledgerStatementData = {
                        organizationId: props.organizationId,
                        partyorvendorId: props.partyId,
                        dateFrom: startMonth,
                        dateTo: endMonth,
                      };
                      setLedgerData({
                        ...ledgerData,
                        startMonth: startMonth,
                        endMonth: endMonth,
                      });
                      dispatch(loadLedgerStatmentList(ledgerStatementData));
                    }
                  }}
                  allowClear
                  suffixIcon={<BiCalendar size={18} />}
                  placeholder="Select Calendar"
                />
              )}
            </Col>
            <Col
              md={24}
              lg={4}
              xl={4}
              xxl={4}
              sm={24}
              xs={24}
              className={
                media === "md" || media === "sm" || media === "xs"
                  ? "pr-3 mt-3"
                  : "pr-3"
              }
            >
              {loading ? (
                <Skeleton.Input className="w-[100%]"></Skeleton.Input>
              ) : (
                <div
                  onClick={handleDownloadPDF}
                  className="font-label cursor-pointer flex border p-2 rounded-md border-1 text-center"
                >
                  {downloadLoading ? (
                    <p
                      className={
                        media === "md" || media === "sm" || media === "xs"
                          ? "flex w-[100%] justify-center"
                          : "flex"
                      }
                    >
                      <Spin className="mr-2" /> Downloading
                    </p>
                  ) : (
                    <div
                      className={
                        media === "md" || media === "sm" || media === "xs"
                          ? "flex justify-center"
                          : "flex justify-between"
                      }
                    >
                      <DownloadOutlined className="text-[16px] mr-3" /> Download
                    </div>
                  )}
                </div>
              )}
            </Col>
            <Col
              md={24}
              lg={4}
              xl={4}
              xxl={4}
              sm={24}
              xs={24}
              className={
                media === "md" || media === "sm" || media === "xs"
                  ? "pr-3 mt-3"
                  : "pr-3"
              }
            >
              {loading ? (
                <Skeleton.Input className="w-[100%]"></Skeleton.Input>
              ) : (
                <div
                  className="cursor-pointer w-[100%]"
                  onClick={() => {
                    setPartyPrint(true);
                    setTimeout(() => {
                      setPartyPrint(false);
                    }, 4000);
                  }}
                >
                  <ReactToPrint
                    documentTitle={`LedgerStatement.pdf`}
                    pageStyle="@page { size: A4; margin: 5mm }" // Optional custom print styles */}
                    trigger={() => (
                      <div
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className=" track-wider flex border justify-center pt-2 pb-2 pl-2 pr-4 rounded-md border-1 text-start lg:text-center xl:text-center"
                      >
                        {partyPrint ? (
                          <p className="flex">
                            <Spin className="mr-2" /> Loading
                          </p>
                        ) : (
                          <div className="flex">
                            <PrinterFilled className="cursor-pointer text-[16px] mr-3" />
                            Print PDF
                          </div>
                        )}
                      </div>
                    )}
                    delay={1500}
                    content={() => stockRef.current}
                  />
                </div>
              )}
            </Col>
            {/* <Col md={4} lg={4} xl={4} xxl={4} sm={24} xs={24} className="pr-3">
              {loading ? (
                <Skeleton.Input className="w-[100%]"></Skeleton.Input>
              ) : (
                <div className="text-start">
                  <Popover
                    placement="bottomRight"
                    trigger={"click"}
                    content={ledgerStatementList}
                  >
                    <Tooltip
                      title="Easily perform bulk actions on all your Parties"
                      placement="left"
                      rootClassName="text-[10px]"
                    >
                      <div className="border rounded-sm flex justify-between w-[150px] pl-3 pr-2 pt-2 pb-2 cursor-pointer">
                        <div>
                          <ShareAltOutlined className="mr-2" />
                          Share
                        </div>
                        <DownOutlined />
                      </div>
                    </Tooltip>
                  </Popover>
                </div>
              )}
            </Col> */}
          </Row>
        </Col>
        <Col
          md={24}
          lg={24}
          xl={24}
          xxl={24}
          sm={24}
          xs={24}
          className="mt-4 mb-8 pb-6"
        >
          <div
            // onMouseEnter={() => setMouseEnter(true)}
            // onMouseLeave={() => setMouseEnter(false)}
            className={
              // mouseEnter
              //   ?
              "border border-1 rounded-md p-3 mb-3 add-ledger-statment-main-preview-data"
              // : "border border-1 rounded-md p-3"
            }
          >
            <Row className="flex justify-center">
              <Col className={downloadLoading ? "pr-16 pt-4 pb-4" : ""}>
                <Row ref={stockRef}>
                  <Col
                    md={24}
                    lg={24}
                    xl={24}
                    xxl={24}
                    sm={24}
                    xs={24}
                    className="flex pb-3 pt-3 justify-between border border-b-2 border-x-0 border-t-0"
                  >
                    <div className="">
                      <h1 className="font-semibold party-label text-[18px]">
                        {userName}
                      </h1>
                      <p className="party-label">Phone no: {userMobile}</p>
                    </div>
                    <h1 className="text-[14px] mt-2 party-label">
                      Party Ledger
                    </h1>
                  </Col>
                  <Col
                    md={24}
                    lg={24}
                    xl={24}
                    xxl={24}
                    sm={24}
                    xs={24}
                    className="pt-2 flex justify-between"
                  >
                    <div className="">
                      <h1 className="party-label text-[12px]">To,</h1>
                      <p className="party-label font-semibold text-[14px]">
                        {props.partyName ? props.partyName : ""}
                      </p>
                    </div>
                    <div className="border border-2 p-2">
                      <h1 className="border text-end border-b-2 pb-2 party-label pl-2 border-x-0 border-t-0">
                        {!isEmpty(ledgerData.startMonth)
                          ? ledgerData.startMonth
                          : ledgerData.startOfMonth}{" "}
                        -
                        {!isEmpty(ledgerData.endMonth)
                          ? ledgerData.endMonth
                          : ledgerData.endOfMonth}
                      </h1>
                      <div className="mt-1">
                        <h1 className="text-end text-[12px] party-label">
                          Total Payable
                        </h1>
                        <p className="text-end text-[16px] party-label font-semibold">
                          {totals && totals.balance}
                        </p>
                      </div>
                    </div>
                  </Col>
                  {/* table ledger statement */}
                  <Col
                    md={24}
                    lg={24}
                    xl={24}
                    xxl={24}
                    sm={24}
                    xs={24}
                    className="mt-3 add-create-item-table"
                  >
                    <table className="mb-6 table-purchase-serial table-responsive">
                      <thead>
                        <tr className="table-head-main">
                          <th className="table-purchase-head text-[12px] font-semibold">
                            Date
                          </th>
                          <th className="table-purchase-head text-[12px] font-semibold">
                            Voucher
                          </th>
                          {/* <th className="table-purchase-head text-[12px] font-semibold">
                        Sr No
                      </th> */}
                          <th className="table-purchase-head text-[12px] font-semibold">
                            Credit
                          </th>
                          <th className="table-purchase-head text-[12px] font-semibold">
                            Debit
                          </th>
                          <th className="table-purchase-head text-[12px] font-semibold">
                            TDS deducted by party
                          </th>
                          <th className="table-purchase-head text-[12px] font-semibold">
                            TDS deducted by self
                          </th>
                          <th className="table-purchase-head text-[12px] font-semibold">
                            Balance
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {ledgerStatementTable.map((data, index) => {
                          return (
                            <tr key={index} className="table-purchase-row">
                              <td className="p-3">
                                {data.date
                                  ? moment(data.date).format("DD-MM-YYYY")
                                  : "--"}
                              </td>
                              <td className="p-3">{data.voucher}</td>
                              {/* <td className="p-3">{data.sNo}</td> */}
                              <td className="p-3">
                                {data.credit &&
                                  data.credit.toLocaleString("en-IN")}
                              </td>
                              <td className="p-3">
                                {data.debit &&
                                  data.debit.toLocaleString("en-IN")}
                              </td>
                              <td className="p-3">
                                {data.tdsDeductParty &&
                                  data.tdsDeductParty.toLocaleString("en-IN")}
                              </td>
                              <td className="p-3">
                                {data.tdsDeductSelf &&
                                  data.tdsDeductSelf.toLocaleString("en-IN")}
                              </td>
                              <td className="p-3">
                                {data.balance &&
                                  data.balance.toLocaleString("en-IN")}
                              </td>
                            </tr>
                          );
                        })}

                        <tr className="table-purchase-row">
                          <td
                            className="p-3 font-semibold text-center text-[14px]"
                            colSpan={2}
                          >
                            {"Total"}
                          </td>
                          {/* <td className="p-3">{data.sNo}</td> */}
                          <td className="p-3">
                            {totals && totals.credit
                              ? totals.credit.toLocaleString()
                              : 0}
                          </td>
                          <td className="p-3">
                            {totals && totals.debit
                              ? totals.debit.toLocaleString()
                              : 0}
                          </td>
                          <td className="p-3">
                            {totals && totals.tdsDeductParty
                              ? totals.tdsDeductParty.toLocaleString()
                              : 0}
                          </td>
                          <td className="p-3">
                            {totals && totals.tdsDeductSelf
                              ? totals.tdsDeductSelf.toLocaleString()
                              : 0}
                          </td>
                          <td className="p-3">
                            {totals && totals.tdsDeductSelf
                              ? totals.tdsDeductSelf.toLocaleString()
                              : 0}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </Col>
                </Row>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>
    </React.Fragment>
  );
};

LedgerStatement.propTypes = {
  location: PropTypes.any,
  itemId: PropTypes.any,
  organizationId: PropTypes.any,
  partyName: PropTypes.any,
  ledgerLoading: PropTypes.any,
};

export default LedgerStatement;
