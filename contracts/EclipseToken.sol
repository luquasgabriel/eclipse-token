// SPDX-License-Identifier: MIT

pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Burnable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import {ERC20Capped} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Capped.sol";
import {ERC20Pausable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title Eclipse Token
/// @notice ERC-20 com queima, pausa de emergência e teto máximo de fornecimento.
contract EclipseToken is ERC20Burnable, ERC20Pausable, ERC20Capped, Ownable {
    // 18 casas decimais (padrão do ERC-20). Usado em argumentos de construtor,
    // onde chamar decimals() ainda não é seguro.
    uint256 private constant FATOR = 10 ** 18;

    constructor(uint256 fornecimentoInicial, uint256 teto)
        ERC20("Eclipse Token", "ECL")
        ERC20Capped(teto * FATOR)
        Ownable(msg.sender)
    {
        _mint(msg.sender, fornecimentoInicial * FATOR);
    }

    /// @notice Cria novos tokens até o teto definido no deploy.
    function mint(address destinatario, uint256 quantidade) public onlyOwner {
        _mint(destinatario, quantidade * FATOR);
    }

    /// @notice Congela transferências, mint e burn em uma emergência.
    function pause() external onlyOwner {
        _pause();
    }

    /// @notice Retorna as operações ao estado normal.
    function unpause() external onlyOwner {
        _unpause();
    }

    // ERC20Pausable e ERC20Capped sobrescrevem _update; o Solidity exige
    // uma sobrescrita explícita para resolver a herança múltipla.
    function _update(address from, address to, uint256 value)
        internal
        override(ERC20, ERC20Pausable, ERC20Capped)
    {
        super._update(from, to, value);
    }
}
