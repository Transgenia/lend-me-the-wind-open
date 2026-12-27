import test from 'node:test'
import assert from 'node:assert/strict'
import {sides,sideEngine,sideControls,sideSolution,sideState,sideMove,sideKeyAction,sideKeyHint} from '../src/viento/sides.js'

test('Eight worlds each offer two distinct, English side games',()=>{
  assert.equal(sides.filter(row=>row.length).length,8)
  for(const [i,row] of sides.entries()){
    if(i===6){assert.deepEqual(row,[]);continue}
    assert.equal(row.length,2,`world ${i}`)
    assert.notEqual(row[0].title,row[1].title)
    assert.notEqual(sideEngine(i,0),sideEngine(i,1),`world ${i} should use different game rules`)
    for(const [j,game] of row.entries()){
      assert.ok(game.title.length>0)
      assert.ok(game.description.length>0)
      assert.doesNotMatch(game.title,/\b(el|la|los|las|que|por|para|con)\b/i)
      assert.doesNotMatch(game.description,/\b(el|la|los|las|que|por|para|con)\b/i)
      assert.ok(sideControls(i,j).length>=2)
      assert.ok(sideControls(i,j).length<=5)
    }
  }
})

test('Arrow and WASD keys, Space and Enter map to each keyboard control',()=>{
  for(const [code,action] of Object.entries({ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'tap',Enter:'tap'}))
    assert.equal(sideKeyAction(code),action)
  assert.equal(sideKeyAction('KeyQ'),null)
  for(const [i,row] of sides.entries())for(let j=0;j<row.length;j++){
    const actions=sideControls(i,j),hint=sideKeyHint(i,j)
    assert.match(hint,/Keyboard:/)
    assert.match(hint,/R to replay/)
    assert.match(hint,/B \/ Esc to return/)
    if(actions.includes('tap'))assert.match(hint,/Space \/ Enter to act/)
    for(const action of actions)assert.ok(['left','right','up','down','tap'].includes(action),`world ${i} game ${j}: ${action}`)
  }
})

for(const i of [0,1,2,3,4,5,7,8])for(let j=0;j<2;j++){
  test(`World ${i}, game ${j}: misses leave progress intact and the guide sequence wins`,()=>{
    const solution=sideSolution(i,j)
    assert.ok(solution.length>=3)
    let state=sideState(i,j)
    const miss=sideMove(i,j,state,'wrong command')
    assert.equal(miss.outcome,'miss')
    assert.deepEqual(miss.state,state)
    let result
    for(const action of solution){
      result=sideMove(i,j,state,action)
      assert.notEqual(result.outcome,'miss',`action ${action}`)
      state=result.state
    }
    assert.equal(result.outcome,'won')
    assert.ok(state.step>0)
    assert.equal(sideMove(i,j,state,solution.at(-1)).outcome,'miss')
  })
}

for(const [i,j] of [[0,0],[2,1],[3,1],[5,1]]){
  test(`World ${i}, game ${j}: route controls cannot leave the drawn path`,()=>{
    const state=sideState(i,j)
    const result=sideMove(i,j,state,'left')
    assert.equal(result.outcome,'miss')
    assert.equal(result.state.x,0)
    assert.equal(result.state.y,0)
  })
}
