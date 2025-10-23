import React, { useEffect, useState } from "react";
import MetaTags from "react-meta-tags";
import {
  Col,
  // Dropdown,
  Popover,
  Row,
  Select,
  Skeleton,
  // Table,
  Tooltip,
} from "antd";
import "./index.css";
import {
  DownloadOutlined,
  DownOutlined,
  ShareAltOutlined,
  PrinterFilled,
} from "@ant-design/icons";
import { ledgerStatementDetails, ledgerStatementList } from "./data";
// import { useHistory } from "react-router";
import { BiCalendar } from "react-icons/bi";

const LedgerStatement = () => {
  const [loading, setLoading] = useState(false);
  const [mouseEnter, setMouseEnter] = useState(false);
  // const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 2000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [selectDays, setSelectDays] = useState([]);

  return (
    <React.Fragment>
      <div className="">
        <MetaTags>
          <title>Items | Mbook</title>
        </MetaTags>
      </div>

      <Row className="border-solid pb-4 mb-4 rounded-sm bg-[#ffffff]">
        <Col span={24}>
          <Row>
            <Col span={4} className="pr-3">
              {loading ? (
                <Skeleton.Input className="w-[100%]"></Skeleton.Input>
              ) : (
                <Select
                  suffixIcon={<BiCalendar size={16} />}
                  placeholder="Select Days"
                  value={selectDays}
                  onChange={(e) => setSelectDays(e)}
                  className="h-[40px] w-[100%]"
                />
              )}
            </Col>
            <Col span={4} className="pr-3">
              {loading ? (
                <Skeleton.Input className="w-[100%]"></Skeleton.Input>
              ) : (
                <div className="flex border p-2 rounded-md border-1 text-center">
                  <DownloadOutlined className="text-[16px] mr-3" /> Download
                </div>
              )}
            </Col>
            <Col span={4} className="pr-3">
              {loading ? (
                <Skeleton.Input className="w-[100%]"></Skeleton.Input>
              ) : (
                <div className="flex border p-2 rounded-md  border-1 text-center">
                  <PrinterFilled className="text-[16px] mr-3" /> Print
                </div>
              )}
            </Col>
            <Col span={4} className="pr-3">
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
            </Col>
          </Row>
        </Col>
        <Col span={24} className="mt-4 mb-8 pb-6">
          <div
            onMouseEnter={() => setMouseEnter(true)}
            onMouseLeave={() => setMouseEnter(false)}
            className={
              mouseEnter
                ? "border border-1 rounded-md p-3 mb-3 add-ledger-statment-main"
                : "border border-1 rounded-md p-3"
            }
          >
            <Row>
              <Col
                span={24}
                className="flex pb-3 pt-3 justify-between border border-b-2 border-x-0 border-t-0"
              >
                <div className="">
                  <h1 className="font-semibold party-label text-[18px]">
                    MEQUALS TECH
                  </h1>
                  <p className="party-label">Phone no: 7339019191</p>
                </div>
                <h1 className="text-[14px] mt-2 party-label">Party Ledger</h1>
              </Col>
              <Col span={24} className="pt-2 flex justify-between">
                <div className="">
                  <h1 className="party-label text-[12px]">To,</h1>
                  <p className="party-label font-semibold text-[14px]">
                    Faizal
                  </p>
                </div>
                <div className="border border-2 p-2">
                  <h1 className="border text-end border-b-2 pb-2 party-label pl-2 border-x-0 border-t-0">
                    2023-08-21 - 2024-08-19
                  </h1>
                  <div className="mt-1">
                    <h1 className="text-end text-[12px] party-label">
                      Total Payable
                    </h1>
                    <p className="text-end text-[16px] party-label font-semibold">
                      350
                    </p>
                  </div>
                </div>
              </Col>
              {/* table ledger statement */}
              <Col span={24} className="mt-3 add-create-item-table">
                <table className="mb-6 table-purchase-serial table-responsive">
                  <thead>
                    <tr className="table-head-main">
                      <th className="table-purchase-head text-[12px] font-semibold">
                        Date
                      </th>
                      <th className="table-purchase-head text-[12px] font-semibold">
                        Voucher
                      </th>
                      <th className="table-purchase-head text-[12px] font-semibold">
                        Sr No
                      </th>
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
                    {ledgerStatementDetails.map((data, index) => {
                      return (
                        <tr key={index} className="table-purchase-row">
                          <td className="p-3">{data.date}</td>
                          <td className="p-3">{data.voucher}</td>
                          <td className="p-3">{data.sNo}</td>
                          <td className="p-3">{data.credit}</td>
                          <td className="p-3">{data.debit}</td>
                          <td className="p-3">{data.tdsDeductParty}</td>
                          <td className="p-3">{data.tdsDeductSelf}</td>
                          <td className="p-3">{data.balance}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>
    </React.Fragment>
  );
};

export default LedgerStatement;
