import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

function RadioBtn(props) {
	return (
		<input
		  type="radio"
		  onClick={props.onClick}
			name={props.name}
			value={props.value}
			defaultChecked={props.dC}
		>
		</input>
	);
}

class RectangleCanvas extends React.Component {
  constructor(props) {
  	super(props);
  	this.canvasRef = React.createRef();
  	// Drawn geometry. Props are the radio targets; this catches up over ANIM_MS.
  	this.current = {
  		size: props.size,
  		triSize: props.triSize,
  		triHeight: props.triHeight,
  	};
  	this.anim = null;
  	this.rafId = null;
  	this.tick = this.tick.bind(this);
  }

  componentDidMount() {
  	this.drawStuff();
  }

  componentDidUpdate(prevProps) {
  	if (
  		prevProps.size !== this.props.size ||
  		prevProps.triSize !== this.props.triSize ||
  		prevProps.triHeight !== this.props.triHeight
  	) {
  		this.animateToProps();
  	}
  	// Setting the canvas width attribute clears the bitmap, so redraw after commit.
  	this.drawStuff();
  }

  componentWillUnmount() {
  	if (this.rafId != null) {
  		cancelAnimationFrame(this.rafId);
  		this.rafId = null;
  	}
  	this.anim = null;
  }

  animateToProps() {
  	const to = {
  		size: this.props.size,
  		triSize: this.props.triSize,
  		triHeight: this.props.triHeight,
  	};
  	if (prefersReducedMotion()) {
  		if (this.rafId != null) {
  			cancelAnimationFrame(this.rafId);
  			this.rafId = null;
  		}
  		this.anim = null;
  		this.current = to;
  		this.drawStuff();
  		return;
  	}
  	// Retarget from whatever is on screen, including a value mid-ease.
  	this.anim = {
  		from: {
  			size: this.current.size,
  			triSize: this.current.triSize,
  			triHeight: this.current.triHeight,
  		},
  		to: to,
  		start: performance.now(),
  	};
  	if (this.rafId == null) {
  		this.rafId = requestAnimationFrame(this.tick);
  	}
  }

  tick(now) {
  	const anim = this.anim;
  	if (!anim) {
  		this.rafId = null;
  		return;
  	}
  	let t = (now - anim.start) / ANIM_MS;
  	if (t > 1) t = 1;
  	const e = easeInOut(t);
  	this.current = {
  		size: anim.from.size + (anim.to.size - anim.from.size) * e,
  		triSize: anim.from.triSize + (anim.to.triSize - anim.from.triSize) * e,
  		triHeight: anim.from.triHeight + (anim.to.triHeight - anim.from.triHeight) * e,
  	};
  	if (t === 1) {
  		this.current = anim.to;
  		this.anim = null;
  		this.rafId = null;
  	} else {
  		this.rafId = requestAnimationFrame(this.tick);
  	}
  	this.drawStuff();
  }

  drawStuff() {
  	const canvas = this.canvasRef.current;
  	if (!canvas) return;
  	const size = this.current.size;
  	const a = this.current.triSize;
  	// Integer bitmap matches the animated rectangle so a growing frame is not clipped.
  	const w = Math.round(size * 1.618);
  	const h = Math.round(size);
  	if (canvas.width !== w) canvas.width = w;
  	if (canvas.height !== h) canvas.height = h;
  	const ctx = canvas.getContext('2d');
  	ctx.fillStyle = '#ffff99';
  	ctx.fillRect(0, 0, w, h);
  	ctx.fillStyle = 'rgb(125, 125, 25)';
  	ctx.beginPath();
  	ctx.moveTo(w / 2 - a / 2, 0);
  	ctx.lineTo(w / 2 + a / 2, 0);
  	const triHeight = a / 2 * Math.tan(degToRad(60));
  	const adjTriHeight = triHeight * this.current.triHeight;
  	ctx.lineTo(w / 2, adjTriHeight);
  	ctx.lineTo(w / 2 - a / 2, 0);
  	ctx.fill();
  }

  render() {
  	const w = Math.round(this.current.size * 1.618);
  	const h = Math.round(this.current.size);
  	return (
  		<canvas
  			width={w}
  			height={h}
  			ref={this.canvasRef}
  			className='golden-rectangle'
  		>
  		</canvas>
  	);
  }
}

class SizeSelector extends React.Component {
  constructor(props) {
  	super(props);
  	this.state = {
  		size: 150,
  		triSize: 100,
  		triHeight: 1,
  	};
  }
	
	handleClick(e) {
		if(e.target.value === 'small') {
			if(e.target.name === 'rect') { 
        this.setState({size: 150});
      } else if(e.target.name === 'tri') {
      	this.setState({triSize: 100});
      } else if(e.target.name === 'triHeight') {
      	this.setState({triHeight: 1});
      }
    } else if(e.target.value === 'medium') {
      if(e.target.name === 'rect') { 
        this.setState({size: 250});
      } else if(e.target.name === 'tri') {
      	this.setState({triSize: 200});
      } else if(e.target.name === 'triHeight') {
      	this.setState({triHeight: 1.5});
      }
    } else if(e.target.value === 'large') {
			if(e.target.name === 'rect') { 
        this.setState({size: 350});
      } else if(e.target.name === 'tri') {
      	this.setState({triSize: 300});
      } else if(e.target.name === 'triHeight') {
      	this.setState({triHeight: 2});
      }
    }   
	}

	arrayOfRadioBtn(grpName) {
		let myArr = [];
		let sizes = ['small', 'medium', 'large'];
		let smMdLg = ['sm', 'md', 'lg'];
		for (let a = 0; a < 3; a++) {
			myArr.push(
				<span key={'span'+grpName+a}>
					<RadioBtn
				    onClick={e => this.handleClick(e)}
				    name={grpName}
				    value={sizes[a]}
				    
				    dC={(a === 0) ? true : false}
				  />
					<span>{smMdLg[a]}</span>
				</span>
			)
		}
		return myArr;
	}

	renderRectangleCanvas() {
		return (
			<RectangleCanvas
				size={this.state.size}
				triSize={this.state.triSize}
				triHeight={this.state.triHeight}
			/>
		);
	}

	render() {
		return (
			<div>
			  <span className='ctrlTitle'>Rectangle:</span>
        {this.arrayOfRadioBtn('rect')}
        <br />
        <span className='ctrlTitle'>Triangle:</span>
        {this.arrayOfRadioBtn('tri')}
        <br />
        <span className='ctrlTitle'>Triangle Height:</span>
        {this.arrayOfRadioBtn('triHeight')}
        <br />
        {this.renderRectangleCanvas()}
      </div>
		);
	}

}



// ========================================



const root = createRoot(document.getElementById('root'));
root.render(
  <SizeSelector />
);

function degToRad(degrees) {
	return degrees * Math.PI / 180;
}

const ANIM_MS = 500;

function easeInOut(t) {
	return t < 0.5
		? 4 * t * t * t
		: 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function prefersReducedMotion() {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
