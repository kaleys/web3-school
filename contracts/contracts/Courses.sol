// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract Courses {
  address public owner;
  IERC20 public token;

  // 平台手续费百分比，有小数的向上取整
  uint256 public feePercent = 5;

  struct Course {
    uint256 id;
    address creator;
    uint256 price;
  }

  // 课程id -> 课程信息
  mapping (uint256 => Course) coursesInfo;
  // 课程id -> buyer
  mapping(uint256 => mapping(address => bool)) courseStudents;

  // 事件日志
  event CourseCreated(uint256 indexed courseId, address indexed creator, uint256 price);
  event CourseBought(uint256 indexed courseId, address indexed buyer, uint256 creatorPrice, uint256 fee);

  constructor(address _token){
    owner = msg.sender;
    token = IERC20(_token);
  }

  // 创建课程
  function createCourse(uint256 courseId, uint256 coursePrice) external {
    require(coursesInfo[courseId].creator == address(0), unicode'课程已创建');

    coursesInfo[courseId] = Course({
      id: courseId, 
      creator: msg.sender,
      price: coursePrice
    });

    emit CourseCreated(courseId, msg.sender, coursePrice);
  }

  //买课程
  function buyCourse(uint256 courseId) external {

    //课程信息判断
    Course storage course = coursesInfo[courseId];
    require(course.creator != address(0), unicode'课程不存在');
    require(!courseStudents[courseId][msg.sender],unicode'已购买');

    uint256 price = course.price;
    // 余额以及授权余额判断
    require(token.balanceOf(msg.sender) >= price, unicode'代币余额不足');
    require(token.allowance(msg.sender, address(this)) >= price, unicode'请先授权合约');

    // 计算费用，百分比，向上取整
    uint256 fee = (price * feePercent + 99) / 100;
    uint256 creatorAmount = price - fee;

    // 平台owner转账
    token.transferFrom(msg.sender, owner, fee);
    token.transferFrom(msg.sender, course.creator, creatorAmount);

    // 修改购买记录
    courseStudents[courseId][msg.sender] = true;

    emit CourseBought(courseId, msg.sender, creatorAmount, fee);

  }

  // 查询用户是否已经购买课程
  function hasBought(uint256 courseId, address user) external view returns (bool) {
    return courseStudents[courseId][user];
  }

  // 设置平台手续费
  function setFeePercent(uint256 _feePercent) external {
    require(msg.sender == owner, 'Only owner');
    require(_feePercent <=100, 'Fee too high');
    feePercent = _feePercent;
  }
}