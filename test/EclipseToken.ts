import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();

const FATOR = 10n ** 18n;
const FORNECIMENTO = 1_000_000n;
const TETO = 5_000_000n;

describe("EclipseToken", function () {
  async function implantarFixture() {
    const [dono, outraConta] = await ethers.getSigners();
    const token = await ethers.deployContract("EclipseToken", [FORNECIMENTO, TETO]);
    return { token, dono, outraConta };
  }

  it("tem o nome e o símbolo corretos", async function () {
    const { token } = await networkHelpers.loadFixture(implantarFixture);
    expect(await token.name()).to.equal("Eclipse Token");
    expect(await token.symbol()).to.equal("ECL");
  });

  it("credita todo o fornecimento inicial ao dono", async function () {
    const { token, dono } = await networkHelpers.loadFixture(implantarFixture);
    const saldoDono = await token.balanceOf(dono.address);
    expect(await token.totalSupply()).to.equal(saldoDono);
    expect(saldoDono).to.equal(FORNECIMENTO * FATOR);
  });

  it("permite transferir tokens entre contas", async function () {
    const { token, outraConta } = await networkHelpers.loadFixture(implantarFixture);
    await token.transfer(outraConta.address, 100n);
    expect(await token.balanceOf(outraConta.address)).to.equal(100n);
  });

  it("impede que outra conta faça mint", async function () {
    const { token, outraConta } = await networkHelpers.loadFixture(implantarFixture);
    await expect(
      token.connect(outraConta).mint(outraConta.address, 100n),
    ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
  });

  it("expõe o teto máximo de fornecimento", async function () {
    const { token } = await networkHelpers.loadFixture(implantarFixture);
    expect(await token.cap()).to.equal(TETO * FATOR);
  });

  it("permite mint até o teto", async function () {
    const { token, dono } = await networkHelpers.loadFixture(implantarFixture);
    await token.mint(dono.address, TETO - FORNECIMENTO);
    expect(await token.totalSupply()).to.equal(TETO * FATOR);
  });

  it("rejeita mint que ultrapassaria o teto", async function () {
    const { token, outraConta } = await networkHelpers.loadFixture(implantarFixture);
    await expect(token.mint(outraConta.address, TETO)).to.be.revertedWithCustomError(
      token,
      "ERC20ExceededCap",
    ).withArgs((FORNECIMENTO + TETO) * FATOR, TETO * FATOR);
  });

  it("permite queimar os próprios tokens", async function () {
    const { token, dono } = await networkHelpers.loadFixture(implantarFixture);
    const cemTokens = 100n * FATOR;
    await expect(token.burn(cemTokens))
      .to.emit(token, "Transfer")
      .withArgs(dono.address, ethers.ZeroAddress, cemTokens);

    expect(await token.balanceOf(dono.address)).to.equal((FORNECIMENTO - 100n) * FATOR);
    expect(await token.totalSupply()).to.equal((FORNECIMENTO - 100n) * FATOR);
  });

  it("permite burnFrom usando allowance", async function () {
    const { token, dono, outraConta } = await networkHelpers.loadFixture(implantarFixture);
    const cemTokens = 100n * FATOR;
    await token.approve(outraConta.address, cemTokens);
    await token.connect(outraConta).burnFrom(dono.address, cemTokens);

    expect(await token.allowance(dono.address, outraConta.address)).to.equal(0n);
    expect(await token.balanceOf(dono.address)).to.equal((FORNECIMENTO - 100n) * FATOR);
  });

  it("rejeita burnFrom sem allowance suficiente", async function () {
    const { token, dono, outraConta } = await networkHelpers.loadFixture(implantarFixture);
    await expect(
      token.connect(outraConta).burnFrom(dono.address, 1n),
    ).to.be.revertedWithCustomError(token, "ERC20InsufficientAllowance");
  });

  it("bloqueia transferência, mint e burn enquanto pausado", async function () {
    const { token, dono, outraConta } = await networkHelpers.loadFixture(implantarFixture);
    await token.pause();
    expect(await token.paused()).to.equal(true);

    await expect(token.transfer(outraConta.address, 1n)).to.be.revertedWithCustomError(
      token,
      "EnforcedPause",
    );
    await expect(token.mint(dono.address, 1n)).to.be.revertedWithCustomError(
      token,
      "EnforcedPause",
    );
    await expect(token.burn(1n)).to.be.revertedWithCustomError(token, "EnforcedPause");
  });

  it("só o dono pode pausar e despausar", async function () {
    const { token, outraConta } = await networkHelpers.loadFixture(implantarFixture);
    await expect(
      token.connect(outraConta).pause(),
    ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
    await expect(
      token.connect(outraConta).unpause(),
    ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
  });

  it("retoma as operações após unpause", async function () {
    const { token, outraConta } = await networkHelpers.loadFixture(implantarFixture);
    await token.pause();
    await token.unpause();
    expect(await token.paused()).to.equal(false);

    await token.transfer(outraConta.address, 100n);
    expect(await token.balanceOf(outraConta.address)).to.equal(100n);
  });
});
