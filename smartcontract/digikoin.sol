// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract DigiKoin is ERC20, Ownable {
    uint256 public constant GOLD_GRAM_TO_TOKEN_RATIO = 1;
    mapping(address => uint256) public dividends;
    mapping(address => uint256) public equityStake;

    event TokensPurchased(address indexed investor, uint256 amount);
    event TokensRedeemed(address indexed investor, uint256 amount);
    event EquityInvested(address indexed investor, uint256 amount);
    event DividendsPaid(address indexed investor, uint256 amount);

    constructor() ERC20("DigiKoin", "DKN") {
        _mint(msg.sender, 1000000 * 10 ** decimals()); // Initial supply
    }

    function purchaseTokens() external payable {
        uint256 tokensToMint = msg.value * GOLD_GRAM_TO_TOKEN_RATIO;
        _mint(msg.sender, tokensToMint);
        emit TokensPurchased(msg.sender, tokensToMint);
    }

    function redeemTokens(uint256 tokenAmount) external {
        require(balanceOf(msg.sender) >= tokenAmount, "Insufficient balance");
        _burn(msg.sender, tokenAmount);
        payable(msg.sender).transfer(tokenAmount / GOLD_GRAM_TO_TOKEN_RATIO);
        emit TokensRedeemed(msg.sender, tokenAmount);
    }

    function investInEquity(uint256 amount) external {
        require(balanceOf(msg.sender) >= amount, "Insufficient balance");
        _burn(msg.sender, amount);
        equityStake[msg.sender] += amount;
        emit EquityInvested(msg.sender, amount);
    }

    function distributeDividends(address[] calldata investors, uint256[] calldata amounts) external onlyOwner {
        require(investors.length == amounts.length, "Mismatched input lengths");
        for (uint256 i = 0; i < investors.length; i++) {
            dividends[investors[i]] += amounts[i];
            emit DividendsPaid(investors[i], amounts[i]);
        }
    }

    function claimDividends() external {
        require(dividends[msg.sender] > 0, "No dividends available");
        uint256 amount = dividends[msg.sender];
        dividends[msg.sender] = 0;
        payable(msg.sender).transfer(amount);
        emit DividendsPaid(msg.sender, amount);
    }
}
