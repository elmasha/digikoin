const {
  time,
  loadFixture,
} = require("@nomicfoundation/hardhat-toolbox/network-helpers");
const { anyValue } = require("@nomicfoundation/hardhat-chai-matchers/withArgs");
const { expect } = require("chai");
const { ethers } = require("hardhat");


  // We define a fixture to reuse the same setup in every test.
  // We use loadFixture to run this setup once, snapshot that state,
  // and reset Hardhat Network to that snapshot in every test.
  describe("DigiKoin Smart Contract", function () {
    let DigiKoin, digikoin, owner, addr1, addr2;
  
    beforeEach(async function () {
      DigiKoin = await ethers.getContractFactory("DigiKoin");
      [owner, addr1, addr2] = await ethers.getSigners();
      digikoin = await DigiKoin.deploy();
      await digikoin.deployed();
    });
  
    it("Should deploy with the correct name and symbol", async function () {
      expect(await digikoin.name()).to.equal("DigiKoin");
      expect(await digikoin.symbol()).to.equal("DKN");
    });
  
    it("Should allow users to purchase tokens", async function () {
      await digikoin.connect(addr1).purchaseTokens({ value: ethers.utils.parseEther("1") });
      expect(await digikoin.balanceOf(addr1.address)).to.equal(ethers.utils.parseEther("1"));
    });
  
    it("Should allow users to redeem tokens", async function () {
      await digikoin.connect(addr1).purchaseTokens({ value: ethers.utils.parseEther("2") });
      await digikoin.connect(addr1).redeemTokens(ethers.utils.parseEther("1"));
      expect(await digikoin.balanceOf(addr1.address)).to.equal(ethers.utils.parseEther("1"));
    });
  
    it("Should allow users to invest in equity", async function () {
      await digikoin.connect(addr1).purchaseTokens({ value: ethers.utils.parseEther("5") });
      await digikoin.connect(addr1).investInEquity(ethers.utils.parseEther("3"));
      expect(await digikoin.equityStake(addr1.address)).to.equal(ethers.utils.parseEther("3"));
    });
  
    it("Should distribute dividends to investors", async function () {
      await digikoin.connect(addr1).purchaseTokens({ value: ethers.utils.parseEther("10") });
      await digikoin.connect(addr1).investInEquity(ethers.utils.parseEther("5"));
      await digikoin.distributeDividends([addr1.address], [ethers.utils.parseEther("2")]);
      expect(await digikoin.dividends(addr1.address)).to.equal(ethers.utils.parseEther("2"));
    });
  
    it("Should allow users to claim dividends", async function () {
      await digikoin.connect(addr1).purchaseTokens({ value: ethers.utils.parseEther("10") });
      await digikoin.connect(addr1).investInEquity(ethers.utils.parseEther("5"));
      await digikoin.distributeDividends([addr1.address], [ethers.utils.parseEther("2")]);
      await digikoin.connect(addr1).claimDividends();
      expect(await digikoin.dividends(addr1.address)).to.equal(0);
    });
  });

