# Eclipse Token — atividade prática (ERC-20)

**Aluno:** Alberto Cesar Pinheiro · **GitHub:** [albertojbe](https://github.com/albertojbe)
**Disciplina:** Tópicos Especiais em Sistemas de Informação
**Professor:** Elvys Soares

Token fungível ERC-20 construído com Hardhat 3, TypeScript, ethers.js e OpenZeppelin Contracts 5.

## O token

| Propriedade | Valor |
| :-- | :-- |
| Nome | Eclipse Token |
| Símbolo | ECL |
| Casas decimais | 18 |
| Fornecimento inicial (deploy local) | 100.000.000 ECL |
| Teto máximo (deploy local) | 200.000.000 ECL |
| Endereço no nó local do Hardhat | `0x5FbDB2315678afecb367f032d93F642f64180aa3` |

O endereço acima é válido apenas na rede local (`chainId 31337`) iniciada com `npx hardhat node`. Na Sepolia, o endereço muda a cada deploy.

## Desafios extras implementados

1. **Queima (burn)** — herança de `ERC20Burnable`: qualquer titular pode chamar `burn` sobre seus próprios tokens ou `burnFrom` usando allowance.
2. **Pausa de emergência** — herança de `ERC20Pausable` com `pause()` e `unpause()` restritas ao dono (`Ownable`). Enquanto pausado, transferências, mint e burn revertem com `EnforcedPause`.
3. **Teto de fornecimento (cap)** — herança de `ERC20Capped`: `cap()` é imutável e um mint que ultrapasse o teto reverte com `ERC20ExceededCap`.
4. **Mini dApp** — página [`dapp/index.html`](dapp/index.html) que consulta nome, símbolo, decimais, fornecimento, teto, estado de pausa e o saldo de qualquer endereço usando ethers.js via CDN.

Prévia da página consultando o token implantado localmente:

![Mini dApp consultando o saldo do Eclipse Token](dapp/preview.png)

## Testes

Os testes em [`test/EclipseToken.ts`](test/EclipseToken.ts) cobrem nome/símbolo, fornecimento, transferência, controle de acesso do mint, teto, burn, burnFrom, pausa e despausa.

```sh
npx hardhat test
```

Resultado da execução de referência: **18 testes passando** (3 testes Solidity do Contador + 15 testes Mocha, sendo 13 do Eclipse Token).

Fluxo recomendado antes de testar:

```sh
npx hardhat build
npx tsc --noEmit
npx hardhat test
```

## Deploy local

```sh
npx hardhat node
# em outro terminal:
npx hardhat ignition deploy ignition/modules/EclipseToken.ts --network localhost
```

O módulo [`ignition/modules/EclipseToken.ts`](ignition/modules/EclipseToken.ts) aceita dois parâmetros. Para usar valores diferentes dos padrões, edite [`ignition/parameters.local.json`](ignition/parameters.local.json) e informe o arquivo com `--parameters`:

```sh
npx hardhat ignition deploy ignition/modules/EclipseToken.ts --network localhost \
  --parameters ignition/parameters.local.json
```

O arquivo de exemplo define `fornecimentoInicial = 1.000.000` e `teto = 5.000.000`.

Para usar a página de consulta, abra `dapp/index.html` no navegador, informe o endereço do contrato, o endereço da carteira e a URL RPC `http://127.0.0.1:8545`. Se a URL RPC ficar em branco, a página usa a MetaMask.

## Deploy na Sepolia

Configure os segredos no Hardhat Keystore (nunca no código):

```sh
npx hardhat keystore set SEPOLIA_RPC_URL
npx hardhat keystore set SEPOLIA_PRIVATE_KEY
npx hardhat ignition deploy ignition/modules/EclipseToken.ts --network sepolia
```

## Estrutura

```text
contracts/EclipseToken.sol        contrato com burn, pausa e cap
test/EclipseToken.ts              testes de integração (Mocha + ethers)
ignition/modules/EclipseToken.ts  deploy parametrizado
ignition/parameters.local.json    exemplo de parâmetros de deploy
dapp/index.html                   mini dApp de consulta de saldo
dapp/preview.png                  captura da página em funcionamento
hardhat.config.ts                 configuração das redes
```

## Projeto base

Este repositório deriva do projeto inicial de Hardhat 3 com Mocha e ethers.js. Consulte a [documentação do Hardhat](https://hardhat.org/docs/getting-started#getting-started-with-hardhat-3) e a [documentação do OpenZeppelin](https://docs.openzeppelin.com/contracts/5.x/erc20) para detalhes adicionais.
